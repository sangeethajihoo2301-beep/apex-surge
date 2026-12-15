import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export function SubjectCardDetail({ title = "", subtitle = "", items = [], onClose = () => {} }) {
  return (
    <AnimatePresence>
      {title && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-background/70 backdrop-blur-sm flex items-end md:items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="w-full max-w-lg max-h-[75vh] flex flex-col rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div>
                <h3 className="font-semibold text-sm">{title}</h3>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Nothing here yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.dot && <span className={`w-2 h-2 rounded-full ${item.dot} flex-shrink-0`} />}
                        <span className="text-sm truncate">{item.label}</span>
                      </div>
                      {item.value && <span className="text-xs text-muted-foreground tabular-nums flex-shrink-0 ml-2">{item.value}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}