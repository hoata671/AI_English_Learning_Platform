import axios from "axios";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
  timeout: 10000
});

httpClient.interceptors.request.use((config) => {
  try {
    const rawAuth = localStorage.getItem("star_english_auth");

    if (rawAuth) {
      const auth = JSON.parse(rawAuth);
      config.headers.Authorization = `Bearer ${auth.access_token}`;
    }
  } catch {
    localStorage.removeItem("star_english_auth");
  }

  return config;
});

export default httpClient;
