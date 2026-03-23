// Popup: marker tıklanınca özet; durum, öncelik puanı ve seviye.
import StatusBadge from "../badges/StatusBadge";
import PriorityBadge from "../badges/PriorityBadge";
import PriorityLevelBadge from "../badges/PriorityLevelBadge";

export default function ComplaintPopup({ complaint }) {
  const score = complaint.priorityScore ?? complaint.priority;

  return (
    <div className="max-w-[220px] text-sm text-slate-700">
      <p className="font-semibold leading-snug">{complaint.title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <StatusBadge rawStatus={complaint.rawStatus} status={complaint.status} />
        <PriorityLevelBadge level={complaint.priorityLevel} />
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Öncelik puanı:{" "}
        <span className="font-semibold tabular-nums text-slate-800">{score}</span>
        <span className="text-slate-500">/10</span>
      </p>
      <div className="mt-1">
        <PriorityBadge score={score} />
      </div>
      <p className="mt-2 text-xs text-slate-600">Mahalle: {complaint.neighborhood}</p>
      <p className="text-xs text-slate-600">Kategori: {complaint.category}</p>
      <p className="mt-1 text-xs text-slate-500">Tarih: {complaint.date}</p>
    </div>
  );
}
