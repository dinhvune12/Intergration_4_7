import { API } from "./config.js";

async function request(url, { method="GET", headers={}, body } = {}) {
  const res = await fetch(url, { method, headers, body });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error)) ? (data.message || data.error) : ("HTTP " + res.status);
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const http = {
  get: (url, opts={}) => request(url, { ...opts, method:"GET" }),
  postJson: (url, json, opts={}) => request(url, { ...opts, method:"POST", headers:{ "Content-Type":"application/json", ...(opts.headers||{}) }, body: JSON.stringify(json) }),
};

export function mojiAuthHeaders(){
  const token = localStorage.getItem("MOJI_ACCESS_TOKEN");
  return token ? { Authorization: "Bearer " + token } : {};
}

export function socialUrl(path){ return API.SOCIAL_BASE.replace(/\/$/,"") + path; }
export function mojiUrl(path){ return API.MOJI_BASE.replace(/\/$/,"") + path; }
