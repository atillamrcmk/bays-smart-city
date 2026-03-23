// Tablo: şikayet listesi; öncelik puanı + seviye rozeti, durum rozeti.
import { Link } from "react-router-dom";
import StatusBadge from "./badges/StatusBadge";
import PriorityBadge from "./badges/PriorityBadge";
import PriorityLevelBadge from "./badges/PriorityLevelBadge";
import { enrichComplaintRow } from "../utils/complaintMappers";

export default function ComplaintTable({ items }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-card">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-100">
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
            <th className="px-4 py-3">Başlık</th>
            <th className="px-4 py-3">Kategori</th>
            <th className="px-4 py-3">Mahalle</th>
            <th className="px-4 py-3">Öncelik</th>
            <th className="px-4 py-3">Durum</th>
            <th className="px-4 py-3">Tarih</th>
            <th className="px-4 py-3">Detay</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {items.map((item) => {
            const row = enrichComplaintRow(item);
            const score = row.priorityScore ?? row.priority;
            return (
              <tr key={row.id} className="text-slate-700 transition-colors hover:bg-slate-50/80">
                <td className="max-w-[220px] truncate px-4 py-3 font-medium text-slate-800">{row.title}</td>
                <td className="px-4 py-3">{row.category}</td>
                <td className="px-4 py-3">{row.neighborhood}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-base font-semibold text-slate-800">{score}</span>
                      <span className="text-xs text-slate-500">/10</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PriorityLevelBadge level={row.priorityLevel} />
                      <PriorityBadge score={score} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge rawStatus={row.rawStatus} status={row.status} />
                </td>
                <td className="px-4 py-3 tabular-nums text-slate-600">{row.date}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/kayitlar/${row.id}`}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Detay
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
