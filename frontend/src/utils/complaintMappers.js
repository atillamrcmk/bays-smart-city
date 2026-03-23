// API complaint payload mappers used across pages.
import { toUiStatus } from "./status";

/** priority_reason JSONB / string güvenli ayrıştırma. */
export function parsePriorityReason(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    try {
      const p = JSON.parse(value);
      return Array.isArray(p) ? p.filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/** API'de level yoksa skordan türet (mock / eski kayıtlar). */
export function derivePriorityLevelFromScore(score) {
  const n = Number(score);
  if (Number.isNaN(n)) return null;
  if (n <= 3) return "low";
  if (n <= 6) return "medium";
  if (n <= 8) return "high";
  return "critical";
}

/** Liste/mock satırlarında eksik alanları tamamlar. */
export function enrichComplaintRow(item) {
  if (!item) return item;
  let rawStatus = item.rawStatus;
  if (rawStatus == null) {
    const s = item.status;
    if (s === "open" || s === "yeni") rawStatus = "open";
    else if (s === "in_progress" || s === "işlemde" || s === "islemde") rawStatus = "in_progress";
    else if (s === "closed" || s === "çözüldü" || s === "cozuldu") rawStatus = "closed";
  }
  const priorityScore = item.priorityScore ?? item.priority ?? null;
  const priorityLevel =
    item.priorityLevel ??
    item.priority_level ??
    derivePriorityLevelFromScore(priorityScore);
  const priorityReason = parsePriorityReason(item.priorityReason ?? item.priority_reason);

  return { ...item, rawStatus, priorityScore, priorityLevel, priorityReason };
}

export function mapComplaintToRow(item) {
  const latitude = item.latitude != null ? Number(item.latitude) : null;
  const longitude = item.longitude != null ? Number(item.longitude) : null;
  const priorityScore = item.priority_score ?? null;
  const priorityLevel =
    item.priority_level ?? derivePriorityLevelFromScore(priorityScore);
  const priorityReason = parsePriorityReason(item.priority_reason);

  return {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    neighborhood: item.neighborhood,
    priority: priorityScore ?? "-",
    priorityScore,
    priorityLevel,
    priorityReason,
    status: toUiStatus(item.status),
    rawStatus: item.status,
    date: item.created_at ? String(item.created_at).slice(0, 10) : "-",
    createdAt: item.created_at || null,
    updatedAt: item.updated_at || null,
    latitude,
    longitude,
    coordinates:
      latitude != null && longitude != null ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : "-",
  };
}
