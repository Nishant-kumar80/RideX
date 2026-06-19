import axios from "axios";

// ── Create instance ──────────────────────────────────────────
const axiosInstance = axios.create({
  baseURL: "",
  timeout: 15000, // 15 second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request interceptor — attach token to every request ──────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor — handle errors globally ────────────
axiosInstance.interceptors.response.use(
  (response) => response, // pass through success

  (error) => {
    const status = error?.response?.status;

    // 401 Unauthorized — token invalid/expired
    if (status === 401) {
      console.warn("Session expired or invalid token — logging out");
      clearSessionAndRedirect();
      return Promise.reject(error);
    }

    // 403 Forbidden — token valid but no permission
    if (status === 403) {
      console.warn("Access forbidden");
      return Promise.reject(error);
    }

    // Network error — server down or no internet
    if (!error.response) {
      console.error("Network error — server may be down");
      return Promise.reject(new Error("Network error. Please check your connection."));
    }

    return Promise.reject(error);
  }
);

// ── Clear session and redirect to login ──────────────────────
const clearSessionAndRedirect = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user_id");
  localStorage.removeItem("user");

  // Only redirect if not already on login/register page
  const publicPaths = ["/login", "/register", "/"];
  if (!publicPaths.includes(window.location.pathname)) {
    window.location.href = "/login";
  }
};

export { axiosInstance, clearSessionAndRedirect };