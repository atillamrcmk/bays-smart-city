// Durum rozeti — renkler API durumuna göre; metin Türkçe.
import { getStatusBadgeClassName } from "../../utils/semanticColors";
import { toUiStatus } from "../../utils/status";

export default function StatusBadge({ status, rawStatus, className = "" }) {
  const label = rawStatus != null ? toUiStatus(rawStatus) : status || "—";
  const classes = getStatusBadgeClassName(rawStatus ?? status);

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${classes} ${className}`}>
      {label}
    </span>
  );
}
