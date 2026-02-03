import React from "react";
import { Link, Route, Routes, Navigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import PostsPublic from "./pages/PostsPublic.jsx";
import MojiLogin from "./pages/MojiLogin.jsx";
import MojiDiscord from "./pages/MojiDiscord.jsx";

export default function App(){
  return (
    <div className="container">
      <header className="row" style={{justifyContent:"space-between", marginBottom: 12}}>
        <div className="row">
          <div className="card" style={{padding:"10px 12px"}}><strong>Unified Web</strong></div>
          <nav className="row small">
            <Link className="btn" to="/">Home</Link>
            <Link className="btn" to="/posts">Posts (Public)</Link>
            <Link className="btn" to="/chat">Moji Chat</Link>
          </nav>
        </div>
        <div className="row small">
          <Link className="btn" to="/moji/login">Login Moji</Link>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/posts" element={<PostsPublic/>}/>
        <Route path="/moji/login" element={<MojiLogin/>}/>
        <Route path="/chat" element={<MojiDiscord/>}/>
        <Route path="*" element={<Navigate to="/" replace />}/>
      </Routes>
    </div>
  );
}
