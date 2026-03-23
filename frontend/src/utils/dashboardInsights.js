// Dashboard özetinde mock fallback için öncelik ve risk metrikleri (API yokken).
import { derivePriorityLevelFromScore } from "./complaintMappers";

export function buildMockPriorityInsights(complaints) {
  if (!complaints?.length) {
    return {
      criticalComplaintsCount: 0,
      highPriorityComplaintsCount: 0,
      topRiskNeighborhood: null,
      topCategoryByOpenCount: null,
    };
  }

  const criticalComplaintsCount = complaints.filter(
    (c) => derivePriorityLevelFromScore(c.priority) === "critical"
  ).length;

  const highPriorityComplaintsCount = complaints.filter(
    (c) => derivePriorityLevelFromScore(c.priority) === "high"
  ).length;

  const nh = {};
  complaints.forEach((c) => {
    if (c.status === "yeni" || c.status === "islemde") {
      nh[c.neighborhood] = (nh[c.neighborhood] || 0) + 1;
    }
  });
  const topNh = Object.entries(nh).sort((a, b) => b[1] - a[1])[0];

  const cat = {};
  complaints
    .filter((c) => c.status === "yeni")
    .forEach((c) => {
      cat[c.category] = (cat[c.category] || 0) + 1;
    });
  const topCat = Object.entries(cat).sort((a, b) => b[1] - a[1])[0];

  return {
    criticalComplaintsCount,
    highPriorityComplaintsCount,
    topRiskNeighborhood: topNh
      ? { neighborhood: topNh[0], activeCount: topNh[1] }
      : null,
    topCategoryByOpenCount: topCat ? { category: topCat[0], openCount: topCat[1] } : null,
  };
}
