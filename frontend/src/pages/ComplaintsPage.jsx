// Kayıt liste ekranı: API öncelikli, mock fallback destekli yapı.
import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import FilterBar from "../components/FilterBar";
import ComplaintTable from "../components/ComplaintTable";
import { complaints } from "../data/mockComplaints";
import { getComplaints } from "../services/api/complaintsApi";
import { toApiStatus } from "../utils/status";
import { mapComplaintToRow } from "../utils/complaintMappers";

export default function ComplaintsPage() {
  const [filters, setFilters] = useState({
    category: "",
    neighborhood: "",
    status: "",
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = useMemo(
    () => [...new Set(complaints.map((item) => item.category))],
    []
  );
  const neighborhoods = useMemo(
    () => [...new Set(complaints.map((item) => item.neighborhood))],
    []
  );
  const statuses = ["yeni", "işlemde", "çözüldü"];
  const filteredMock = useMemo(
    () =>
      complaints.filter((item) => {
        const normalizedMockStatus =
          item.status === "islemde"
            ? "işlemde"
            : item.status === "cozuldu"
            ? "çözüldü"
            : item.status;
        const c = filters.category ? item.category === filters.category : true;
        const n = filters.neighborhood ? item.neighborhood === filters.neighborhood : true;
        const s = filters.status ? normalizedMockStatus === filters.status : true;
        return c && n && s;
      }),
    [filters]
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchComplaints() {
      setLoading(true);
      setError("");

      try {
        const statusForApi = toApiStatus(filters.status);

        const response = await getComplaints({
          category: filters.category,
          neighborhood: filters.neighborhood,
          status: statusForApi,
        });

        if (isMounted && response?.success && Array.isArray(response?.data)) {
          const mapped = response.data.map(mapComplaintToRow);
          setItems(mapped);
        } else if (isMounted) {
          setError("Kayıt verisi beklenen formatta alınamadı.");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Kayıtlar alınırken bir hata oluştu.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchComplaints();
    return () => {
      isMounted = false;
    };
  }, [filters]);

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({ category: "", neighborhood: "", status: "" });
  };

  return (
    <div>
      <Header
        title="Şikayet / Talep Listesi"
        description="Kayıtları filtreleyin, inceleyin ve detay sayfasına geçin."
      />

      {loading && (
        <div className="mb-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Kayıtlar yükleniyor...
        </div>
      )}

      {!loading && error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} Mock veriler gösteriliyor.
        </div>
      )}

      <FilterBar
        filters={filters}
        categories={categories}
        neighborhoods={neighborhoods}
        statuses={statuses}
        onChange={handleChange}
        onReset={handleReset}
      />

      <ComplaintTable items={!error ? items : filteredMock} />
    </div>
  );
}
