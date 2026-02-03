export const API = {
  SOCIAL_BASE: localStorage.getItem("SOCIAL_BASE") || "http://localhost:4000",
  MOJI_BASE: localStorage.getItem("MOJI_BASE") || "http://localhost:5001",
};

export function setBaseUrls({ socialBase, mojiBase }){
  if (socialBase) localStorage.setItem("SOCIAL_BASE", socialBase);
  if (mojiBase) localStorage.setItem("MOJI_BASE", mojiBase);
}
