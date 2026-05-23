import axios from "axios";

// ======================================================
// BASE URL
// ======================================================

const baseURL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// ======================================================
// AXIOS INSTANCE
// ======================================================

const api = axios.create({
  baseURL,
});

// ======================================================
// ATTACH JWT TOKEN
// ======================================================

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// ======================================================
// EXPORTS
// ======================================================

export default api;

export const API_BASE = baseURL;