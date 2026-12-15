import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { SSC_SUBJECTS, getSyllabus } from "@/lib/studyUtils";

const PAGES = [
  { label: "Dashboard", to: "/" },
  { label: "Subjects", to: "/subjects" },
  { label: "Profile", to: "/profile" },
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const pages = PAGES.map((p) => ({ ...p, type: "Page" }));
    const topics = [];
    for (const sub of SSC_SUBJECTS) {
      for (const h of getSyllabus(sub.id)) {
        for (const t of h.topics) {
          topics.push({ label: `${sub.short} · ${t}`, to: `/syllabus/${sub.id}`, type: "Topic" });
        }
      }
    }
    return [...pages, ...topics];
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items.slice(0, 8);
    return items.filter((i) => i.label.toLowerCase().includes(s)).slice(0, 24);
  }, [q, items]);

  function go(item) {
    setOpen(false);
    setQ("");
    navigate(item.to);
  }

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
      >
        <Search className="w-4 h-4 flex-shrink-0" />
        <span>Search topics &amp; pages…</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[120] bg-background/70 backdrop-blur-sm flex items-start justify-center pt-20 px-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 p-3 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics or pages…" className="flex-1 bg-transparent outline-none text-sm" />
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-accent"><X className="w-4 h-4" /></button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No matches</p>
              ) : filtered.map((it, i) => (
                <button key={i} onClick={() => go(it)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent text-left">
                  <span className="text-[10px] uppercase tracking-wide font-semibold text-muted-foreground w-12">{it.type}</span>
                  <span className="text-sm flex-1">{it.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}