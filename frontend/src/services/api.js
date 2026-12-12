import axios from "axios";
import { ADMIN_LOGIN_PATH } from "../utils/hosts";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Origin without "/api" — used to build direct links to statically-served files (uploads)
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

// Turns a saved upload path ("/uploads/staff/123.jpg") into a full address the browser can load.
// Links to other websites and empty values pass through unchanged.
export const resolveUpload = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url || "");

// Same, but shows the grey silhouette when there is no photo
export const resolvePhoto = (url) => resolveUpload(url) || "/placeholder-avatar.png";

const api = axios.create({
  baseURL: API_BASE_URL
});

// Attach the admin's login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the backend says the saved login is no longer valid (expired, or the account was removed),
// forget it and send the admin back to the sign-in page. A wrong password on the sign-in form
// itself is not treated this way.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const savedLogin = localStorage.getItem("adminToken");

    if (error.response?.status === 401 && savedLogin && !url.includes("/auth/login")) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");
      if (window.location.pathname !== ADMIN_LOGIN_PATH) window.location.assign(ADMIN_LOGIN_PATH);
    }

    return Promise.reject(error);
  }
);

export default api;
