// Sağ panel: seçili kayıt, "Neden kritik?" gerekçeleri ve görünen liste.
import { Link } from "react-router-dom";
import StatusBadge from "../badges/StatusBadge";
import PriorityBadge from "../badges/PriorityBadge";
import PriorityLevelBadge from "../badges/PriorityLevelBadge";
import { enrichComplaintRow } from "../../utils/complaintMappers";

export default function SelectedComplaintPanel({ selected, visibleItems, onSelect }) {
  const sel = enrichComplaintRow(selected);
  const score = sel?.priorityScore ?? sel?.priority;
  const isRisky = sel?.priorityLevel === "critical" || sel?.priorityLevel === "high";

  return (
    <aside className="xl:col-span-4 rounded-lg border border-slate-200 bg-white p-4 shadow-card">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Seçili Kayıt Detayı</h3>

      {sel ? (
        <article
          className={`rounded-md border p-3 ${
            sel.priorityLevel === "critical"
              ? "border-red-300 bg-red-50/40"
              : sel.priorityLevel === "high"
                ? "border-orange-200 bg-orange-50/30"
                : "border-slate-200"
          }`}
        >
          <div className="mb-2 flex flex-wrap gap-2">
            <StatusBadge rawStatus={sel.rawStatus} status={sel.status} />
            <PriorityLevelBadge level={sel.priorityLevel} />
            <PriorityBadge score={score} />
          </div>
          <p className="text-sm font-semibold text-slate-800">{sel.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{sel.description}</p>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <p>
              Öncelik puanı:{" "}
              <span className="font-semibold tabular-nums text-slate-900">{score}</span>
              <span className="text-slate-500">/10</span>
            </p>
            <p>Mahalle: {sel.neighborhood}</p>
            <p>Kategori: {sel.category}</p>
            <p>Tarih: {sel.date}</p>
            <p className="text-slate-500">Koordinat: {sel.coordinates}</p>
          </div>

          {isRisky && sel.priorityReason?.length > 0 && (
            <div className="mt-3 rounded-md border border-slate-200 border-l-4 border-l-slate-600 bg-white/80 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                Neden Kritik?
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                {sel.priorityReason.slice(0, 5).map((line, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!isRisky && sel.priorityReason?.length > 0 && (
            <div className="mt-3 rounded-md border border-slate-200 bg-slate-50/90 p-3">
              <p className="mb-2 text-xs font-semibold text-slate-600">Öncelik Gerekçesi</p>
              <ul className="space-y-1 text-xs text-slate-700">
                {sel.priorityReason.slice(0, 3).map((line, idx) => (
                  <li key={idx} className="list-inside list-disc">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            to={`/kayitlar/${sel.id}`}
            className="mt-3 inline-flex rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Detaya git
          </Link>
        </article>
      ) : (
        <p className="text-sm text-slate-500">Haritadan bir kayıt seçin.</p>
      )}

      <div className="mt-4 border-t border-slate-200 pt-3">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Görünen Kayıtlar
        </h4>
        <div className="max-h-[240px] space-y-2 overflow-auto">
          {visibleItems.map((item) => {
            const row = enrichComplaintRow(item);
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full rounded-md border border-slate-200 p-2 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <p className="text-xs font-medium text-slate-800">{row.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <PriorityLevelBadge level={row.priorityLevel} />
                  <span className="text-xs tabular-nums text-slate-600">{row.priorityScore}</span>
                  <StatusBadge rawStatus={row.rawStatus} status={row.status} />
                </div>
              </button>
            );
          })}
          {!visibleItems.length && (
            <p className="text-sm text-slate-500">Filtreye uygun kayıt bulunamadı.</p>
          )}
        </div>
      </div>
    </aside>
  );
}
