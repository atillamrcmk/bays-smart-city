// Reusable filter controls for listing page.
export default function FilterBar({
  filters,
  categories,
  neighborhoods,
  statuses,
  onChange,
  onReset,
}) {
  const baseClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-500 focus:outline-none";

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-4">
      <select
        className={baseClass}
        value={filters.category}
        onChange={(e) => onChange("category", e.target.value)}
      >
        <option value="">Tum kategoriler</option>
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className={baseClass}
        value={filters.neighborhood}
        onChange={(e) => onChange("neighborhood", e.target.value)}
      >
        <option value="">Tum mahalleler</option>
        {neighborhoods.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className={baseClass}
        value={filters.status}
        onChange={(e) => onChange("status", e.target.value)}
      >
        <option value="">Tum durumlar</option>
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onReset}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Filtreleri Sifirla
      </button>
    </div>
  );
}
