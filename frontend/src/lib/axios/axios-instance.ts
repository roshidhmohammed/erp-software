import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const url = axios.isAxiosError(error) ? error.config?.url ?? "" : "";
    const isAuthEndpoint = /\/auth\/(?:employee\/|super-admin\/)?(?:login|register|refresh|me|logout|logout-all)$/.test(url);
    if (axios.isAxiosError(error) && error.response?.status === 401 && !isAuthEndpoint) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);
