// Complaint status mapping helpers for API <-> UI consistency.
const STATUS_LABELS = {
  open: "yeni",
  in_progress: "işlemde",
  closed: "çözüldü",
};

export function toUiStatus(status) {
  return STATUS_LABELS[status] || status || "-";
}

export function toApiStatus(uiStatus) {
  if (uiStatus === "yeni") return "open";
  if (uiStatus === "işlemde") return "in_progress";
  if (uiStatus === "çözüldü") return "closed";
  return "";
}
