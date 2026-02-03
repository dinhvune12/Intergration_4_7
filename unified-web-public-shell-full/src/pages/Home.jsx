import React, { useState } from "react";
import { API, setBaseUrls } from "../api/config.js";

export default function Home(){
  const [socialBase, setSocialBase] = useState(API.SOCIAL_BASE);
  const [mojiBase, setMojiBase] = useState(API.MOJI_BASE);

  const save = () => {
    setBaseUrls({ socialBase, mojiBase });
    location.reload();
  };

  return (
    <div className="grid2">
      <div className="card">
        <h2 className="h2">Cấu hình 2 server</h2>
        <div className="muted">
          SocialEcho (posts public): <span className="kbd">{API.SOCIAL_BASE}</span><br/>
          Moji (chat/groups): <span className="kbd">{API.MOJI_BASE}</span>
        </div>
        <div className="hr"/>
        <label className="muted">Social base URL</label>
        <input className="input" value={socialBase} onChange={e=>setSocialBase(e.target.value)} />
        <label className="muted">Moji base URL</label>
        <input className="input" value={mojiBase} onChange={e=>setMojiBase(e.target.value)} />
        <button className="btn" onClick={save}>Save</button>

        <div className="hr"/>
        <div className="muted">
          <b>Quan trọng để xem posts không cần login:</b><br/>
          Bạn cần patch SocialEcho server để có endpoint <span className="kbd">GET /posts/public-feed</span>.
          Trong file zip có folder <span className="kbd">server-patches</span> để bạn copy đè.
        </div>
      </div>

      <div className="card">
        <h2 className="h2">Luồng dùng</h2>
        <div className="muted">
          <ol>
            <li>Chạy SocialEcho server</li>
            <li>Chạy Moji backend</li>
            <li>Vào Posts để xem feed (không login)</li>
            <li>Vào Login Moji để lấy token</li>
            <li>Vào Moji Chat để tạo group & nhắn tin (giống Discord)</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
