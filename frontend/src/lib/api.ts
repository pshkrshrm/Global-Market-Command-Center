import axios from "axios";
import type { AuthResponse, Holding, NewsItem, Quote, WatchlistItem } from "../types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api"
});

export async function getMarkets() {
  return (await api.get<Quote[]>("/markets")).data;
}

export async function getCommodities() {
  return (await api.get<Quote[]>("/commodities")).data;
}

export async function getCurrencies() {
  return (await api.get<Quote[]>("/currencies")).data;
}

export async function getNews() {
  return (await api.get<NewsItem[]>("/news")).data;
}

export async function getWatchlist() {
  return (await api.get<WatchlistItem[]>("/watchlist")).data;
}

export async function getPortfolio() {
  return (await api.get<Holding[]>("/portfolio")).data;
}

export async function registerUser(payload: { name: string; email: string; password: string }) {
  return (await api.post<AuthResponse>("/auth/register", payload)).data;
}

export async function loginUser(payload: { email: string; password: string }) {
  return (await api.post<AuthResponse>("/auth/login", payload)).data;
}
