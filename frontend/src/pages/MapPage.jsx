// Harita operasyon ekranı: gerçek API verisi, filtreleme ve senkron panel.
import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import { complaints } from "../data/mockComplaints";
import { getComplaints } from "../services/api/complaintsApi";
import { derivePriorityLevelFromScore, mapComplaintToRow } from "../utils/complaintMappers";
import MapFilters from "../components/map/MapFilters";
import MapSummaryCards from "../components/map/MapSummaryCards";
import ComplaintMap from "../components/map/ComplaintMap";
import SelectedComplaintPanel from "../components/map/SelectedComplaintPanel";
import { applyMapFilters, getMapMetrics } from "../utils/mapHelpers";
import { toUiStatus } from "../utils/status";

export default function MapPage() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    neighborhood: "",
    status: "",
    minPriority: 1,
    onlyOpen: false,
  });

  const fallbackItems = useMemo(
    () =>
      complaints.map((item) => {
        const raw =
          item.status === "islemde" ? "in_progress" : item.status === "cozuldu" ? "closed" : "open";
        const priorityScore = item.priority;
        return {
          ...item,
          priority: priorityScore,
          priorityScore,
          priorityLevel: derivePriorityLevelFromScore(priorityScore),
          priorityReason: [],
          rawStatus: raw,
          status: toUiStatus(raw),
          date: item.date,
          description: item.description,
          latitude: Number(item.coordinates?.split(",")[0]) || 40.2555,
          longitude: Number(item.coordinates?.split(",")[1]) || 40.2249,
          coordinates: item.coordinates || "40.255500, 40.224900",
        };
      }),
    []
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchMapData() {
      setError("");
      try {
        const response = await getComplaints();
        if (isMounted && response?.success && Array.isArray(response?.data)) {
          const mapped = response.data.map(mapComplaintToRow).filter((row) => row.latitude && row.longitude);
          setItems(mapped);
        } else if (isMounted) {
          setError("Harita kayıtları alınamadı.");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Harita kayıtları alınırken bir hata oluştu.");
        }
      }
    }

    fetchMapData();
    return () => {
      isMounted = false;
    };
  }, []);

  const sourceItems = items.length ? items : fallbackItems;
  const filteredItems = useMemo(() => applyMapFilters(sourceItems, filters), [sourceItems, filters]);
  const categories = useMemo(
    () => [...new Set(sourceItems.map((i) => i.category))].sort((a, b) => a.localeCompare(b, "tr")),
    [sourceItems]
  );
  const neighborhoods = useMemo(
    () => [...new Set(sourceItems.map((i) => i.neighborhood))].sort((a, b) => a.localeCompare(b, "tr")),
    [sourceItems]
  );
  const metrics = useMemo(() => getMapMetrics(filteredItems), [filteredItems]);

  useEffect(() => {
    if (!filteredItems.length) {
      setSelected(null);
      return;
    }

    if (!selected || !filteredItems.some((item) => item.id === selected.id)) {
      setSelected(filteredItems[0]);
    }
  }, [filteredItems, selected]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      category: "",
      neighborhood: "",
      status: "",
      minPriority: 1,
      onlyOpen: false,
    });
  };

  return (
    <div>
      <Header
        title="Harita"
        description="Bayburt merkez şikayet/talep yoğunluğu, öncelik ve operasyon görünümü."
      />

      {!!error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} Mock verisi gösteriliyor.
        </div>
      )}

      <MapSummaryCards metrics={metrics} />
      <MapFilters
        filters={filters}
        categories={categories}
        neighborhoods={neighborhoods}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {!filteredItems.length && (
        <div className="mb-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Seçilen filtrelere uygun harita kaydı bulunamadı.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <ComplaintMap items={filteredItems} selected={selected} onSelect={setSelected} />
        <SelectedComplaintPanel
          selected={selected}
          visibleItems={filteredItems}
          onSelect={setSelected}
        />
      </div>
    </div>
  );
}
