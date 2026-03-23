// Dashboard endpoint cagrilarini tek noktada toplar.
import apiClient from "./client";

export async function getDashboardSummary() {
  return apiClient.get("/api/dashboard/summary");
}
