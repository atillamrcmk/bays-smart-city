// Harita: filtre, metrik ve marker — öncelik seviyesi ve puana göre vurgu.
import L from "leaflet";

const STATUS_COLORS = {
  open: "#2563eb",
  in_progress: "#d97706",
  closed: "#16a34a",
};

const HIGH_SCORE_COLOR = "#dc2626";
const LEVEL_HIGH_COLOR = "#ea580c";
const LEVEL_CRITICAL_COLOR = "#991b1b";

export function getStatusColor(status) {
  return STATUS_COLORS[status] || "#64748b";
}

export function createComplaintIcon(complaint) {
  const score = Number(complaint.priorityScore ?? complaint.priority ?? 0);
  const level = complaint.priorityLevel;

  let color = getStatusColor(complaint.rawStatus);
  let size = 15;
  let ring = "1px";

  if (level === "critical") {
    color = LEVEL_CRITICAL_COLOR;
    size = 22;
    ring = "4px";
  } else if (level === "high") {
    color = LEVEL_HIGH_COLOR;
    size = 19;
    ring = "3px";
  } else if (!Number.isNaN(score) && score >= 7) {
    color = HIGH_SCORE_COLOR;
    size = 18;
    ring = "3px";
  }

  return L.divIcon({
    className: "custom-complaint-marker",
    html: `<span style="
      display:inline-block;
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:2px solid #ffffff;
      box-shadow:0 0 0 ${ring} rgba(15,23,42,0.28);
    "></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -10],
  });
}

export function applyMapFilters(items, filters) {
  return items.filter((item) => {
    const categoryOk = filters.category ? item.category === filters.category : true;
    const neighborhoodOk = filters.neighborhood ? item.neighborhood === filters.neighborhood : true;
    const statusOk = filters.status ? item.rawStatus === filters.status : true;
    const minPriorityOk = Number(item.priorityScore || 0) >= Number(filters.minPriority || 1);
    const onlyOpenOk = filters.onlyOpen ? item.rawStatus === "open" : true;
    const hasCoordinates = item.latitude != null && item.longitude != null;

    return categoryOk && neighborhoodOk && statusOk && minPriorityOk && onlyOpenOk && hasCoordinates;
  });
}

export function getMapMetrics(items) {
  const total = items.length;
  const openCount = items.filter((i) => i.rawStatus === "open").length;
  const highPriorityCount = items.filter((i) => Number(i.priorityScore || 0) >= 7).length;

  const byNeighborhood = items.reduce((acc, item) => {
    acc[item.neighborhood] = (acc[item.neighborhood] || 0) + 1;
    return acc;
  }, {});

  const densestNeighborhood =
    Object.entries(byNeighborhood).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  return { total, openCount, highPriorityCount, densestNeighborhood };
}
