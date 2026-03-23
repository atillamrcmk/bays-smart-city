// Dashboard ekranı: API öncelikli, mock fallback destekli görünüm.
import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { CATEGORY_CHART_COLORS, NEIGHBORHOOD_CHART_COLORS } from "../utils/semanticColors";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import ChartCard from "../components/ChartCard";
import ComplaintTable from "../components/ComplaintTable";
import { complaints } from "../data/mockComplaints";
import { getSummaryStats, groupByField, last7DaysTrend } from "../utils/dashboard";
import { getDashboardSummary } from "../services/api/dashboardApi";
import { mapComplaintToRow } from "../utils/complaintMappers";
import { buildMockPriorityInsights } from "../utils/dashboardInsights";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchSummary() {
      setLoading(true);
      setError("");

      try {
        const response = await getDashboardSummary();
        // API contract: { success: true, data: {...} }
        if (isMounted && response?.success && response?.data) {
          setSummary(response.data);
        } else if (isMounted) {
          setError("Sunucudan beklenen özet verisi alınamadı.");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Dashboard verisi alınırken bir hata oluştu.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchSummary();
    return () => {
      isMounted = false;
    };
  }, []);

  const mockStats = useMemo(() => getSummaryStats(complaints), []);
  const mockByCategory = useMemo(() => groupByField(complaints, "category"), []);
  const mockByNeighborhood = useMemo(() => groupByField(complaints, "neighborhood"), []);
  const mockTrend = useMemo(() => last7DaysTrend(complaints), []);
  const mockInsights = useMemo(() => buildMockPriorityInsights(complaints), []);
  const statusRows = summary?.complaintsByStatus || [];
  const solvedFromApi = statusRows.find((row) => row.status === "closed")?.count || 0;
  const newFromApi = statusRows.find((row) => row.status === "open")?.count || 0;
  const inProgressFromApi = statusRows.find((row) => row.status === "in_progress")?.count || 0;
  const recentRows = summary?.recentComplaints?.map(mapComplaintToRow) || [];

  const stats = {
    total: summary?.totalComplaints ?? mockStats.total,
    open: summary ? newFromApi + inProgressFromApi : mockStats.open,
    solved: summary ? solvedFromApi : mockStats.solved,
    highPriority: summary?.highPriorityCount ?? 0,
    critical: summary?.criticalComplaintsCount ?? mockInsights.criticalComplaintsCount,
    highLevelOnly: summary?.highPriorityComplaintsCount ?? mockInsights.highPriorityComplaintsCount,
    topRisk: summary?.topRiskNeighborhood ?? mockInsights.topRiskNeighborhood,
    topCategoryOpen: summary?.topCategoryByOpenCount ?? mockInsights.topCategoryByOpenCount,
  };

  const byCategory =
    summary?.complaintsByCategory?.map((item) => ({
      name: item.category,
      value: item.count,
    })) || mockByCategory;

  const byNeighborhood =
    summary?.complaintsByNeighborhood?.map((item) => ({
      name: item.neighborhood,
      value: item.count,
    })) || mockByNeighborhood;

  const trend =
    summary?.complaintsLast7Days?.map((item) => ({
      day: String(item.day).slice(5),
      value: item.count,
    })) || mockTrend;

  const latest = recentRows.length
    ? recentRows
    : [...complaints].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);

  const isEmpty =
    !loading &&
    !error &&
    (Number(stats.total) === 0 ||
      (byCategory.length === 0 && byNeighborhood.length === 0 && trend.length === 0));

  return (
    <div>
      <Header
        title="Dashboard"
        description="Vatandaş şikayet ve taleplerinin güncel özet görünümü."
      />

      {loading && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Dashboard verileri yükleniyor...
        </div>
      )}

      {!loading && error && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} Mock veriler ile gösterim devam ediyor.
        </div>
      )}

      {isEmpty && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Gösterilecek dashboard verisi bulunamadı.
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard variant="total" title="Toplam Kayıt" value={stats.total} subtitle="Tüm zamanlar" />
        <StatCard variant="open" title="Açık Kayıt" value={stats.open} subtitle="Yeni ve işlemde" />
        <StatCard
          variant="high"
          title="Öncelik Puanı 7+"
          value={stats.highPriority}
          subtitle="Skor eşiği (tüm seviyeler)"
        />
        <StatCard variant="solved" title="Çözülen" value={stats.solved} subtitle="Kapatılan kayıtlar" />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          variant="critical"
          title="Kritik Kayıt"
          value={stats.critical}
          subtitle="Öncelik seviyesi: kritik"
        />
        <StatCard
          variant="highLevel"
          title="Yüksek Öncelikli"
          value={stats.highLevelOnly}
          subtitle="Öncelik seviyesi: yüksek"
        />
        <StatCard
          variant="risk"
          title="En Riskli Mahalle"
          value={stats.topRisk?.neighborhood ?? "—"}
          subtitle={
            stats.topRisk?.activeCount != null
              ? `${stats.topRisk.activeCount} aktif kayıt (açık + işlemde)`
              : "Veri yok"
          }
        />
        <StatCard
          variant="category"
          title="Öne Çıkan Kategori (Açık)"
          value={stats.topCategoryOpen?.category ?? "—"}
          subtitle={
            stats.topCategoryOpen?.openCount != null
              ? `${stats.topCategoryOpen.openCount} açık kayıt`
              : "Veri yok"
          }
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Kategori Dağılımı">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" height={60} interval={0} tick={{ fill: "#475569", fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip formatter={(value) => [`${value} kayıt`, "Toplam"]} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {byCategory.map((_, index) => (
                  <Cell key={`cat-${index}`} fill={CATEGORY_CHART_COLORS[index % CATEGORY_CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Mahalle Bazlı Dağılım">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byNeighborhood}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" height={60} interval={0} tick={{ fill: "#475569", fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip formatter={(value) => [`${value} kayıt`, "Toplam"]} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {byNeighborhood.map((_, index) => (
                  <Cell
                    key={`nh-${index}`}
                    fill={NEIGHBORHOOD_CHART_COLORS[index % NEIGHBORHOOD_CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mb-6">
        <ChartCard title="Son 7 Gün Trend">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#334155" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#334155" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip formatter={(value) => [`${value} kayıt`, "Günlük"]} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#1e293b"
                strokeWidth={2}
                fill="url(#trendFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Son Gelen Kayıtlar</h3>
        <ComplaintTable items={latest} />
      </section>
    </div>
  );
}
