import { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { SUBJECT_COLORS, getCustomSubjects, addCustomSubject, deleteCustomSubject } from "@/lib/studyUtils";
import { toast } from "@/components/ui/use-toast";

export function AddSubjectModal({ onClose, onAdded }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("violet");
  const [custom, setCustom] = useState(() => getCustomSubjects());

  function add() {
    if (!name.trim()) return;
    const id = addCustomSubject(name.trim(), color);
    toast.success("✓ Subject created successfully");
    setName("");
    setCustom(getCustomSubjects());
    onAdded?.(id);
  }

  function remove(id) {
    deleteCustomSubject(id);
    toast.success("✓ Subject deleted");
    setCustom(getCustomSubjects());
  }

  return (
    <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-3 border-b border-border">
          <h3 className="font-semibold text-sm">Add Subject</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-3 space-y-3">
          <div>
            <label className="text-xs text-muted-foreground">Subject name</label>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="e.g. Computer, Banking..." className="mt-1 w-full h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Color</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {Object.entries(SUBJECT_COLORS).map(([key, c]) => (
                <button key={key} onClick={() => setColor(key)} className={`w-7 h-7 rounded-full ${c.dot} ${color === key ? "ring-2 ring-offset-2 ring-offset-card ring-foreground" : ""}`} />
              ))}
            </div>
          </div>
          <button onClick={add} disabled={!name.trim()} className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
          {custom.length > 0 && (
            <div className="pt-2 border-t border-border space-y-1.5">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Your custom subjects</p>
              {custom.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${SUBJECT_COLORS[s.color]?.dot || "bg-violet-500"}`} />
                  <span className="text-sm flex-1">{s.name}</span>
                  <button onClick={() => remove(s.id)} className="p-1 rounded hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}