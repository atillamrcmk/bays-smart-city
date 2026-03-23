// Öncelik puanı rozeti — renk bantları: 1–3 gri, 4–6 sarı, 7–10 kırmızı.
import { getPriorityBadgeClassName } from "../../utils/semanticColors";

export default function PriorityBadge({ score, className = "" }) {
  const text = score === "-" || score == null || score === undefined ? "—" : String(score);

  return (
    <span
      className={`inline-flex min-w-[2rem] justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${getPriorityBadgeClassName(
        score
      )} ${className}`}
    >
      {text}
    </span>
  );
}
