import React, { useEffect, useMemo, useState } from "react";
import { http, socialUrl } from "../api/http.js";

/**
 * Trang này:
 * - Vẫn load public feed từ SocialEcho (không cần login) qua GET /posts/public-feed
 * - Thêm "vỏ tạo post" (frontend-only): lưu post local vào localStorage, KHÔNG gọi API gốc.
 */

function loadLocalPosts(){
  try{
    const raw = localStorage.getItem("LOCAL_POSTS_SHELL") || "[]";
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  }catch{
    return [];
  }
}

function saveLocalPosts(posts){
  localStorage.setItem("LOCAL_POSTS_SHELL", JSON.stringify(posts));
}

export default function PostsPublic(){
  const [limit, setLimit] = useState(20);
  const [skip, setSkip] = useState(0);

  // Remote feed (public)
  const [remotePosts, setRemotePosts] = useState([]);

  // Local shell posts (frontend-only)
  const [localPosts, setLocalPosts] = useState(() => loadLocalPosts());
  const [draft, setDraft] = useState("");
  const [draftCommunity, setDraftCommunity] = useState("Public");
  const [draftUser, setDraftUser] = useState("Guest");

  const [out, setOut] = useState("");

  const merged = useMemo(() => {
    // local post hiển thị lên trước
    return [...localPosts, ...remotePosts];
  }, [localPosts, remotePosts]);

  const loadRemote = async () => {
    setOut("Loading public feed...");
    try{
      const data = await http.get(
        socialUrl(`/posts/public-feed?limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`)
      );
      const list = Array.isArray(data) ? data : (data.formattedPosts || data.posts || data.data || []);
      setRemotePosts(list);
      setOut(`✅ Loaded ${list.length} remote posts (public-feed).`);
    }catch(err){
      setOut(
        "❌ " + (err.data?.message || err.message) +
        "\n\nGợi ý: Bạn chưa patch SocialEcho để có /posts/public-feed (xem folder server-patches trong zip)."
      );
    }
  };

  const createLocalPost = () => {
    const content = draft.trim();
    if (content.length < 10) {
      setOut("❌ Nội dung tối thiểu 10 ký tự (frontend check).");
      return;
    }
    const now = new Date();
    const post = {
      _id: "local_" + now.getTime(),
      __local: true,
      content,
      createdAt: now.toLocaleString(),
      user: { name: draftUser || "Guest" },
      community: { name: draftCommunity || "Public" },
      fileUrl: null,
    };
    const next = [post, ...localPosts];
    setLocalPosts(next);
    saveLocalPosts(next);
    setDraft("");
    setOut("✅ Đã tạo post (frontend-only). Không gọi API.");
  };

  const clearLocal = () => {
    setLocalPosts([]);
    saveLocalPosts([]);
    setOut("✅ Đã xoá toàn bộ local posts.");
  };

  useEffect(()=>{ loadRemote(); /* eslint-disable-next-line */ }, []);

  return (
    <div className="grid2">
      <div className="card">
        <h1 className="h1">Posts (Public + Shell Create Post)</h1>
        <div className="muted">
          <b>Xem bài post không cần login</b> qua endpoint: <span className="kbd">GET /posts/public-feed</span><br/>
          <b>Tạo post</b> bên dưới là <b>frontend-only</b> (vỏ UI) → lưu vào <span className="kbd">localStorage</span>, không gọi API gốc.
        </div>

        <div className="hr"/>

        <h2 className="h2">Tạo post (vỏ UI)</h2>
        <label className="muted">Tên người đăng (local)</label>
        <input className="input" value={draftUser} onChange={e=>setDraftUser(e.target.value)} />
        <label className="muted">Tên kênh/community (local)</label>
        <input className="input" value={draftCommunity} onChange={e=>setDraftCommunity(e.target.value)} />
        <label className="muted">Nội dung (>=10 ký tự)</label>
        <textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Viết gì đó..." />
        <div className="row" style={{justifyContent:"flex-end"}}>
          <button className="btn" onClick={clearLocal}>Clear local</button>
          <button className="btn" onClick={createLocalPost} disabled={draft.trim().length < 10}>Create (local)</button>
        </div>

        <div className="hr"/>

        <h2 className="h2">Remote feed (public)</h2>
        <div className="row">
          <label className="muted">Limit</label>
          <input className="input" style={{width:120}} type="number" min="1" max="100" value={limit} onChange={e=>setLimit(Number(e.target.value))}/>
          <label className="muted">Skip</label>
          <input className="input" style={{width:120}} type="number" min="0" value={skip} onChange={e=>setSkip(Number(e.target.value))}/>
          <button className="btn" onClick={loadRemote}>Reload remote</button>
        </div>

        <div className="hr"/>
        <pre className="item" style={{whiteSpace:"pre-wrap"}}>{out}</pre>
      </div>

      <div className="card">
        <h2 className="h2">Feed (local + remote)</h2>
        <div className="muted">
          Local posts sẽ có badge <span className="kbd">LOCAL</span>.
        </div>
        <div className="hr"/>
        <div className="list">
          {merged.map(p => (
            <div className="item" key={p._id || Math.random()}>
              <div className="row" style={{justifyContent:"space-between"}}>
                <div className="small muted">
                  {p.user?.name || "user"} • {p.community?.name || "community"}
                  {p.__local ? <span className="kbd" style={{marginLeft:8}}>LOCAL</span> : null}
                </div>
                <div className="small muted">{p.createdAt}</div>
              </div>
              <div style={{marginTop:6, whiteSpace:"pre-wrap"}}>{p.content}</div>
              {p.fileUrl ? <div className="small muted" style={{marginTop:8}}>fileUrl: {p.fileUrl}</div> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
