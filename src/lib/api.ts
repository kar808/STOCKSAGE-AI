import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const stocksApi = {
  search: (q: string) => api.get(`/stocks/search?q=${q}`),
  getQuote: (ticker: string) => api.get(`/stocks/${ticker}/quote`),
  getHistory: (ticker: string, period = "1y") => api.get(`/stocks/${ticker}/history?period=${period}`),
  getAnalysis: (ticker: string) => api.get(`/stocks/${ticker}/analysis`),
  getForecast: (ticker: string) => api.get(`/stocks/${ticker}/forecast`),
};

export const portfolioApi = {
  get: () => api.get("/portfolio"),
  add: (data: any) => api.post("/portfolio", data),
  remove: (id: number) => api.delete(`/portfolio/${id}`),
  getAnalysis: () => api.get("/portfolio/analysis"),
};

export const watchlistApi = {
  get: () => api.get("/watchlist"),
  add: (ticker: string) => api.post("/watchlist", { ticker }),
  remove: (ticker: string) => api.delete(`/watchlist/${ticker}`),
};

export const authApi = {
  login: (data: any) => api.post("/auth/login", data),
  register: (data: any) => api.post("/auth/register", data),
};
