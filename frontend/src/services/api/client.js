// Uygulamanin tum HTTP istekleri icin ortak axios istemcisi.
import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Basarili cevaplarda dogrudan veri donmek icin sade interceptor.
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Hata mesaji backend'den geliyorsa onu, yoksa genel mesaji doner.
    const message =
      error?.response?.data?.message || error?.message || "Beklenmeyen bir hata olustu.";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
