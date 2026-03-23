// Kayıt detay sayfası: API öncelikli, mock fallback destekli görünüm.
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/Header";
import StatusBadge from "../components/badges/StatusBadge";
import PriorityBadge from "../components/badges/PriorityBadge";
import PriorityLevelBadge from "../components/badges/PriorityLevelBadge";
import { complaints } from "../data/mockComplaints";
import { getComplaintById } from "../services/api/complaintsApi";
import { enrichComplaintRow, mapComplaintToRow } from "../utils/complaintMappers";

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const mockComplaint = useMemo(
    () => complaints.find((item) => String(item.id) === String(id)),
    [id]
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchComplaint() {
      setLoading(true);
      setError("");
      try {
        const response = await getComplaintById(id);
        if (isMounted && response?.success && response?.data) {
          setComplaint(mapComplaintToRow(response.data));
        } else if (isMounted) {
          setError("Kayıt detayı alınamadı.");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Kayıt detayı alınırken bir hata oluştu.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchComplaint();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const activeComplaint = enrichComplaintRow(complaint || mockComplaint);
  const score = activeComplaint?.priorityScore ?? activeComplaint?.priority;

  if (loading) {
    return (
      <div>
        <Header title="Kayıt Detayı" description="Tekil şikayet/talep kaydı inceleme alanı." />
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Kayıt detayı yükleniyor...
        </div>
      </div>
    );
  }

  if (!activeComplaint) {
    return (
      <div>
        <Header title="Kayıt Bulunamadı" description="İstenen kayıt mevcut değil." />
        <Link to="/kayitlar" className="text-sm text-slate-700 underline">
          Listeye dön
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Header title="Kayıt Detayı" description="Tekil şikayet/talep kaydı inceleme alanı." />

      {!!error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} Mock verisi gösteriliyor.
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <StatusBadge rawStatus={activeComplaint.rawStatus} status={activeComplaint.status} />
          <span className="text-sm text-slate-500">Öncelik puanı</span>
          <span className="text-lg font-semibold tabular-nums text-slate-900">{score}</span>
          <span className="text-sm text-slate-500">/10</span>
          <PriorityLevelBadge level={activeComplaint.priorityLevel} />
          <PriorityBadge score={score} />
        </div>

        <h2 className="mb-3 text-xl font-semibold text-slate-800">{activeComplaint.title}</h2>
        <p className="mb-6 text-sm leading-6 text-slate-600">{activeComplaint.description}</p>

        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Kategori</dt>
            <dd className="font-medium text-slate-800">{activeComplaint.category}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Mahalle</dt>
            <dd className="font-medium text-slate-800">{activeComplaint.neighborhood}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Koordinat Bilgisi</dt>
            <dd className="font-medium text-slate-800">{activeComplaint.coordinates}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Durum</dt>
            <dd>
              <StatusBadge rawStatus={activeComplaint.rawStatus} status={activeComplaint.status} />
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Öncelik Puanı</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <span className="font-semibold tabular-nums text-slate-900">{score}</span>
              <span className="text-slate-500">/10</span>
              <PriorityLevelBadge level={activeComplaint.priorityLevel} />
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Öncelik Seviyesi</dt>
            <dd>
              <PriorityLevelBadge level={activeComplaint.priorityLevel} />
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">Oluşturulma Tarihi</dt>
            <dd className="font-medium text-slate-800">{activeComplaint.date}</dd>
          </div>
        </dl>

        {activeComplaint.priorityReason?.length > 0 && (
          <div className="mt-6 rounded-lg border border-l-4 border-slate-200 border-l-slate-600 bg-slate-50 p-4">
            <p className="mb-3 text-sm font-semibold text-slate-800">Öncelik Gerekçesi</p>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
              {activeComplaint.priorityReason.map((line, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" aria-hidden />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Durum güncelleme işlemi için API hazır; bu alana aksiyon butonları eklenebilir.
          </p>
        </div>
      </section>
    </div>
  );
}
