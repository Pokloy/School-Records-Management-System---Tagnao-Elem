import axios from "axios";

const api = axios.create({
    // Default to same-origin /api so Vite proxy (dev) and LAN devices work without hardcoded IPs.
    baseURL: import.meta.env.VITE_API_URL || "/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("teacher_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("teacher_token");
            localStorage.removeItem("teacher_user");
        }
        return Promise.reject(error);
    },
);

export default api;
