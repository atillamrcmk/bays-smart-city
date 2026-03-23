// Derives dashboard-friendly aggregates from complaint list.
export function getSummaryStats(complaints) {
  const total = complaints.length;
  const open = complaints.filter((c) => c.status !== "cozuldu" && c.status !== "çözüldü").length;
  const highPriority = complaints.filter((c) => Number(c.priority) >= 7).length;
  const solved = complaints.filter((c) => c.status === "cozuldu" || c.status === "çözüldü").length;

  return {
    total,
    open,
    highPriority,
    solved,
  };
}

export function groupByField(complaints, field) {
  const grouped = complaints.reduce((acc, item) => {
    acc[item[field]] = (acc[item[field]] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped).map(([name, value]) => ({ name, value }));
}

export function last7DaysTrend(complaints) {
  const countsByDate = complaints.reduce((acc, item) => {
    acc[item.date] = (acc[item.date] || 0) + 1;
    return acc;
  }, {});

  const result = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({
      day: key.slice(5),
      value: countsByDate[key] || 0,
    });
  }
  return result;
}
