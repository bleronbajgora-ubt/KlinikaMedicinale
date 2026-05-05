import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5284/api";

/** Shared Axios instance: base URL, JSON, auth header, timeout */
const http = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("medix_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    // If auth is missing/expired, force re-login instead of falling back to "offline/demo" mode.
    if (status === 401) {
      localStorage.removeItem("medix_user");
      localStorage.removeItem("medix_access_token");
      localStorage.removeItem("medix_refresh_token");
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default http;
