import React, { useState } from "react";
import { http, mojiUrl } from "../api/http.js";

export default function MojiLogin(){
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [out, setOut] = useState("");

  const login = async (e) => {
    e.preventDefault();
    setOut("Logging in...");
    try{
      const data = await http.postJson(mojiUrl("/api/auth/signin"), { username, password });
      localStorage.setItem("MOJI_ACCESS_TOKEN", data.accessToken || "");
      setOut("✅ Login Moji thành công. Token đã lưu (MOJI_ACCESS_TOKEN).");
    }catch(err){
      setOut("❌ " + (err.data?.message || err.message));
    }
  };

  return (
    <div className="card" style={{maxWidth:520}}>
      <h1 className="h1">Login Moji (để chat)</h1>
      <div className="muted">API: <span className="kbd">POST /api/auth/signin</span></div>
      <div className="hr"/>
      <form className="row" onSubmit={login} style={{alignItems:"stretch"}}>
        <input className="input" placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input className="input" placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn" type="submit">Login</button>
      </form>
      <div className="hr"/>
      <pre className="item" style={{whiteSpace:"pre-wrap"}}>{out}</pre>
    </div>
  );
}
