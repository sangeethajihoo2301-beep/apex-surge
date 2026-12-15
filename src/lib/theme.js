export const VIBES = [
  { id: "lavender", name: "Lavender", emoji: "💜" },
  { id: "deep-lavender", name: "Deep Lavender", emoji: "🟣" },
  { id: "soft-lavender", name: "Soft Lavender", emoji: "🫧" },
  { id: "flowers", name: "Flowers", emoji: "🌸" },
  { id: "nature", name: "Nature", emoji: "🌿" },
  { id: "teddy", name: "Teddy", emoji: "🧸" },
  { id: "love", name: "Love", emoji: "💖" },
  { id: "study", name: "Study", emoji: "📚" },
];

export function getVibe() {
  try { return localStorage.getItem("flowtime_vibe") || "lavender"; } catch { return "lavender"; }
}

export function applyVibe(id) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  VIBES.forEach((v) => root.classList.remove("vibe-" + v.id));
  const valid = VIBES.find((v) => v.id === id) ? id : "lavender";
  root.classList.add("vibe-" + valid);
}

export function setVibe(id) {
  try { localStorage.setItem("flowtime_vibe", id); } catch {}
  applyVibe(id);
}

export function currentVibe() {
  return VIBES.find((v) => v.id === getVibe()) || VIBES[0];
}