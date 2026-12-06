import axios from "axios";

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "") + "/api",
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sahulat_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired or invalid session sends the person back to login.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("sahulat_token")) {
      localStorage.removeItem("sahulat_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

export const errMsg = (e) =>
  e.response?.data?.message || (e.code === "ERR_NETWORK" ? "Cannot reach the server. Check your connection." : e.message);

export const money = (n) => "Rs. " + Number(n || 0).toLocaleString("en-PK");

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const formatTime = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

// Document links can be normal URLs (Cloudinary) or data URLs stored in MongoDB.
export async function openDocument(url) {
  if (!url.startsWith("data:")) return window.open(url, "_blank", "noopener");
  const blob = await (await fetch(url)).blob();
  window.open(URL.createObjectURL(blob), "_blank");
}

let metaPromise;
export const getMeta = () => (metaPromise ||= api.get("/meta").then((r) => r.data.data).catch((e) => { metaPromise = null; throw e; }));
