// Compact metric cards for map-level operational overview.
function Card({ label, value }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-card">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-800">{value}</p>
    </article>
  );
}

export default function MapSummaryCards({ metrics }) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
      <Card label="Haritada Görünen Toplam" value={metrics.total} />
      <Card label="Açık Kayıt" value={metrics.openCount} />
      <Card label="Yüksek Öncelikli (7+)" value={metrics.highPriorityCount} />
      <Card label="En Yoğun Mahalle" value={metrics.densestNeighborhood} />
    </div>
  );
}
