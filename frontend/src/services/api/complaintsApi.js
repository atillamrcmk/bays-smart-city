// Sikayet/talep endpointlerine ait servis fonksiyonlari.
import apiClient from "./client";

export async function getComplaints(params = {}) {
  const { category, neighborhood, status } = params;

  return apiClient.get("/api/complaints", {
    params: {
      ...(category ? { category } : {}),
      ...(neighborhood ? { neighborhood } : {}),
      ...(status ? { status } : {}),
    },
  });
}

export async function getComplaintById(id) {
  return apiClient.get(`/api/complaints/${id}`);
}
