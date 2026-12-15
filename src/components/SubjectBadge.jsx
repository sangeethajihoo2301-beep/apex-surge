import { getColor } from "@/lib/studyUtils";

export function SubjectBadge({ color, name, size = "sm" }) {
  const c = getColor(color);
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${c.soft} ${c.text} ${padding} font-medium`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {name}
    </span>
  );
}