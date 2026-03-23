// Filter controls dedicated to the map operation screen.
const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-500 focus:outline-none";

export default function MapFilters({
  filters,
  categories,
  neighborhoods,
  onChange,
  onReset,
}) {
  return (
    <div className="mb-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-6">
      <select
        className={inputClass}
        value={filters.category}
        onChange={(e) => onChange("category", e.target.value)}
      >
        <option value="">Tüm kategoriler</option>
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className={inputClass}
        value={filters.neighborhood}
        onChange={(e) => onChange("neighborhood", e.target.value)}
      >
        <option value="">Tüm mahalleler</option>
        {neighborhoods.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className={inputClass}
        value={filters.status}
        onChange={(e) => onChange("status", e.target.value)}
      >
        <option value="">Tüm durumlar</option>
        <option value="open">yeni</option>
        <option value="in_progress">işlemde</option>
        <option value="closed">çözüldü</option>
      </select>

      <select
        className={inputClass}
        value={filters.minPriority}
        onChange={(e) => onChange("minPriority", Number(e.target.value))}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
          <option key={score} value={score}>
            Min öncelik: {score}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={filters.onlyOpen}
          onChange={(e) => onChange("onlyOpen", e.target.checked)}
        />
        Sadece açık kayıtlar
      </label>

      <button
        type="button"
        onClick={onReset}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Filtreleri sıfırla
      </button>
    </div>
  );
}
