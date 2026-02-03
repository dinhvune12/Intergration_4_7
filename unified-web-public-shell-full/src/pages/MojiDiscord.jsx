import React, { useEffect, useMemo, useState } from "react";
import { http, mojiAuthHeaders, mojiUrl } from "../api/http.js";

/**
 * ✅ Chat "vỏ" (frontend-only) giống Discord:
 * - Không cần login vẫn tạo "server/group", "channel", gửi tin nhắn (lưu localStorage)
 * - Nếu có MOJI token thì vẫn có thể load conversations/messages thật (tuỳ bạn), nhưng gửi local là mặc định.
 *
 * Mục tiêu: UI demo cho thầy/cô xem luồng, không phụ thuộc API.
 */

const LS_KEY = "LOCAL_CHAT_SHELL_V1";

function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY) || "";
    if (!raw) return null;
    return JSON.parse(raw);
  }catch{
    return null;
  }
}
function saveState(state){
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function makeId(prefix="id"){
  return prefix + "_" + Math.random().toString(16).slice(2) + "_" + Date.now();
}

const defaultState = {
  servers: [
    {
      id: "srv_general",
      name: "General",
      channels: [
        { id: "ch_chat", name: "chat" },
        { id: "ch_random", name: "random" },
      ],
    }
  ],
  messagesByChannel: {
    ch_chat: [
      { id: "m1", author: "System", content: "Chào bạn! Đây là chat vỏ (frontend-only).", ts: new Date().toLocaleString() },
    ],
    ch_random: [],
  }
};

export default function MojiDiscord(){
  const token = localStorage.getItem("MOJI_ACCESS_TOKEN") || "";
  const headers = useMemo(() => mojiAuthHeaders(), [token]);

  // ===== LOCAL SHELL =====
  const [state, setState] = useState(() => loadState() || defaultState);
  const [activeServerId, setActiveServerId] = useState(state.servers[0]?.id || "");
  const [activeChannelId, setActiveChannelId] = useState(state.servers[0]?.channels?.[0]?.id || "");

  const [newServerName, setNewServerName] = useState("");
  const [newChannelName, setNewChannelName] = useState("");
  const [draft, setDraft] = useState("");
  const [author, setAuthor] = useState("Guest");

  // ===== OPTIONAL: REAL MOJI DATA (READ ONLY) =====
  const [mojiConversations, setMojiConversations] = useState([]);
  const [status, setStatus] = useState("");

  const activeServer = state.servers.find(s => s.id === activeServerId) || state.servers[0];
  const channels = activeServer?.channels || [];
  const activeMessages = state.messagesByChannel[activeChannelId] || [];

  const commit = (next) => {
    setState(next);
    saveState(next);
  };

  const createServer = () => {
    const name = newServerName.trim();
    if (!name) return;
    const srv = { id: makeId("srv"), name, channels: [{ id: makeId("ch"), name: "general" }] };
    const next = {
      ...state,
      servers: [srv, ...state.servers],
      messagesByChannel: { ...state.messagesByChannel, [srv.channels[0].id]: [] },
    };
    commit(next);
    setActiveServerId(srv.id);
    setActiveChannelId(srv.channels[0].id);
    setNewServerName("");
  };

  const createChannel = () => {
    const name = newChannelName.trim();
    if (!name || !activeServer) return;
    const ch = { id: makeId("ch"), name };
    const nextServers = state.servers.map(s => {
      if (s.id !== activeServer.id) return s;
      return { ...s, channels: [...(s.channels||[]), ch] };
    });
    const next = { ...state, servers: nextServers, messagesByChannel: { ...state.messagesByChannel, [ch.id]: [] } };
    commit(next);
    setActiveChannelId(ch.id);
    setNewChannelName("");
  };

  const sendLocal = () => {
    const content = draft.trim();
    if (!content) return;
    const msg = { id: makeId("m"), author: author || "Guest", content, ts: new Date().toLocaleString() };
    const next = {
      ...state,
      messagesByChannel: {
        ...state.messagesByChannel,
        [activeChannelId]: [...(state.messagesByChannel[activeChannelId] || []), msg],
      }
    };
    commit(next);
    setDraft("");
  };

  const clearLocalChat = () => {
    localStorage.removeItem(LS_KEY);
    const reset = defaultState;
    setState(reset);
    setActiveServerId(reset.servers[0]?.id || "");
    setActiveChannelId(reset.servers[0]?.channels?.[0]?.id || "");
    setStatus("✅ Đã reset local chat.");
  };

  // ===== OPTIONAL: LOAD MOJI (nếu có token) =====
  const loadMojiConversations = async () => {
    if (!token) {
      setStatus("⚠️ Không có token Moji. Chat vỏ vẫn dùng bình thường.");
      return;
    }
    setStatus("Loading Moji conversations...");
    try{
      const data = await http.get(mojiUrl("/api/conversations"), { headers });
      setMojiConversations(data.conversations || []);
      setStatus("✅ Loaded Moji conversations (read-only).");
    }catch(err){
      setStatus("❌ Moji: " + (err.data?.message || err.message));
    }
  };

  useEffect(() => {
    // đảm bảo active channel hợp lệ khi đổi server
    if (!activeServer) return;
    if (!channels.find(c => c.id === activeChannelId)) {
      const first = channels[0]?.id;
      if (first) setActiveChannelId(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeServerId]);

  return (
    <div className="layout">
      {/* LEFT: servers */}
      <div className="card sidebar">
        <h2 className="h2">Servers</h2>
        <div className="muted">Giống Discord: list server/group (local).</div>
        <div className="hr"/>

        <div className="row">
          <input className="input" placeholder="Tên server..." value={newServerName} onChange={e=>setNewServerName(e.target.value)} />
          <button className="btn" onClick={createServer} disabled={!newServerName.trim()}>+</button>
        </div>

        <div className="hr"/>

        <div className="list">
          {state.servers.map(s => (
            <button
              key={s.id}
              className="btn"
              style={{textAlign:"left", background: activeServerId===s.id ? "#1b1f2d" : undefined}}
              onClick={() => { setActiveServerId(s.id); setActiveChannelId(s.channels?.[0]?.id || ""); }}
            >
              <div><b>{s.name}</b></div>
              <div className="small muted">{(s.channels||[]).length} channels</div>
            </button>
          ))}
        </div>

        <div className="hr"/>
        <button className="btn" onClick={clearLocalChat}>Reset local chat</button>

        <div className="hr"/>
        <h2 className="h2">Moji (optional)</h2>
        <div className="muted">
          Nếu bạn có token Moji thì bấm load để xem conversations thật (chỉ đọc).
        </div>
        <div className="hr"/>
        <button className="btn" onClick={loadMojiConversations}>Load Moji conversations</button>
        <div className="list" style={{marginTop:10}}>
          {mojiConversations.slice(0, 6).map(c => (
            <div className="item" key={c._id}>
              <div className="small muted">{c.type}</div>
              <div><b>{c.type==="group" ? (c.group?.name || "Group") : "Direct"}</b></div>
            </div>
          ))}
        </div>
      </div>

      {/* MIDDLE: channels */}
      <div className="card sidebar">
        <h2 className="h2">Channels</h2>
        <div className="muted">Server: <span className="kbd">{activeServer?.name || "-"}</span></div>
        <div className="hr"/>

        <div className="row">
          <input className="input" placeholder="Tên channel..." value={newChannelName} onChange={e=>setNewChannelName(e.target.value)} />
          <button className="btn" onClick={createChannel} disabled={!newChannelName.trim()}>+</button>
        </div>

        <div className="hr"/>

        <div className="list">
          {channels.map(ch => (
            <button
              key={ch.id}
              className="btn"
              style={{textAlign:"left", background: activeChannelId===ch.id ? "#1b1f2d" : undefined}}
              onClick={() => setActiveChannelId(ch.id)}
            >
              <div><b># {ch.name}</b></div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: chat */}
      <div className="card main">
        <h1 className="h1">Chat</h1>
        <div className="muted">
          Đang ở: <span className="kbd">{activeServer?.name || "-"}</span> / <span className="kbd"># {channels.find(c=>c.id===activeChannelId)?.name || "-"}</span><br/>
          <b>Gửi tin nhắn</b> là <b>frontend-only</b> (lưu localStorage), không gọi API.
        </div>

        {status ? <div className="hr"/> : null}
        {status ? <div className="item" style={{whiteSpace:"pre-wrap"}}>{status}</div> : null}

        <div className="hr"/>

        <div className="list" style={{marginBottom:12}}>
          {activeMessages.map(m => (
            <div className="item" key={m.id}>
              <div className="small muted">{m.author} • {m.ts}</div>
              <div style={{whiteSpace:"pre-wrap", marginTop:6}}>{m.content}</div>
            </div>
          ))}
        </div>

        <div className="hr"/>
        <div className="row">
          <input className="input" style={{maxWidth:220}} value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Tên (local)..." />
          <div className="muted">→</div>
          <div className="muted"><span className="kbd">Guest mode</span></div>
        </div>
        <div className="hr"/>
        <textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Nhập tin nhắn..." />
        <div className="row" style={{justifyContent:"flex-end"}}>
          <button className="btn" onClick={sendLocal} disabled={!draft.trim()}>Send (local)</button>
        </div>
      </div>
    </div>
  );
}
