// Merkezi durum ve öncelik renk sözlüğü — veri anlamı taşıyan, kurumsal palet.

/** API veya UI durumunu normalize eder (badge sınıfları için). */
export function normalizeStatusKey(status) {
  if (!status) return "unknown";
  const s = String(status).toLowerCase();
  if (s === "open" || s === "yeni") return "open";
  if (s === "in_progress" || s === "işlemde" || s === "islemde") return "in_progress";
  if (s === "closed" || s === "çözüldü" || s === "cozuldu") return "closed";
  return "unknown";
}

/** Durum badge Tailwind sınıfları (yeni / işlemde / çözüldü). */
export const STATUS_BADGE_CLASSES = {
  open: "bg-blue-50 text-blue-800 border-blue-200",
  in_progress: "bg-amber-50 text-amber-800 border-amber-200",
  closed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  unknown: "bg-slate-100 text-slate-700 border-slate-200",
};

export function getStatusBadgeClassName(status) {
  const key = normalizeStatusKey(status);
  return STATUS_BADGE_CLASSES[key] || STATUS_BADGE_CLASSES.unknown;
}

/** Öncelik skoru 1–10: düşük / orta / yüksek bantları. */
export function getPriorityTier(score) {
  const n = Number(score);
  if (Number.isNaN(n) || score === "-" || score === null || score === undefined) {
    return "unknown";
  }
  if (n <= 3) return "low";
  if (n <= 6) return "medium";
  return "high";
}

export const PRIORITY_BADGE_CLASSES = {
  low: "bg-slate-100 text-slate-700 border-slate-300",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  high: "bg-red-50 text-red-800 border-red-300 ring-1 ring-red-200/80",
  unknown: "bg-slate-100 text-slate-600 border-slate-200",
};

export function getPriorityBadgeClassName(score) {
  const tier = getPriorityTier(score);
  return PRIORITY_BADGE_CLASSES[tier] || PRIORITY_BADGE_CLASSES.unknown;
}

/** Grafik: kategori başına ayırt edici ama sade renkler (8 kategori). */
export const CATEGORY_CHART_COLORS = [
  "#1e40af",
  "#0f766e",
  "#b45309",
  "#be123c",
  "#4338ca",
  "#0369a1",
  "#6d28d9",
  "#047857",
];

/** Mahalle grafiği: monoton olmayan döngüsel palet. */
export const NEIGHBORHOOD_CHART_COLORS = [
  "#334155",
  "#2563eb",
  "#0d9488",
  "#c2410c",
  "#7c3aed",
  "#15803d",
  "#b91c1c",
  "#0369a1",
];
