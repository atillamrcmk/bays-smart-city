// Öncelik seviyesi rozeti — backend priority_level (low | medium | high | critical).
const LEVEL_LABELS = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
  critical: "Kritik",
};

const LEVEL_CLASSES = {
  low: "border-slate-300 bg-slate-100 text-slate-700",
  medium: "border-amber-300 bg-amber-50 text-amber-900",
  high: "border-orange-300 bg-orange-50 text-orange-900",
  critical: "border-red-400 bg-red-50 text-red-900 ring-1 ring-red-200/90",
};

export default function PriorityLevelBadge({ level, className = "" }) {
  if (!level || !LEVEL_CLASSES[level]) {
    return (
      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-500">
        —
      </span>
    );
  }

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LEVEL_CLASSES[level]} ${className}`}
    >
      {LEVEL_LABELS[level]}
    </span>
  );
}
