import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { tokenStore } from "./tokenStore";

const API_URL = import.meta.env.VITE_API_URL;

/** Ilovadagi barcha so'rovlar shu client orqali ketadi */
export const api = axios.create({
  baseURL: API_URL,
  timeout: 30_000,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

/** Faqat refresh uchun: interceptorlarsiz, aks holda refresh o'zini o'zi chaqirib qolishi mumkin */
const refreshClient = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

// ---------- Refresh ----------

let refreshPromise: Promise<string> | null = null;

/** JWT ichidagi rolni o'qiydi (imzo serverda tekshiriladi, bu faqat qo'shimcha himoya) */
function readRoleFromToken(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const role = (JSON.parse(json) as { role?: unknown }).role;
    return typeof role === "string" ? role : null;
  } catch {
    return null;
  }
}

const STAFF_TOKEN_ROLES = ["superadmin", "operator"];

async function requestNewAccessToken(): Promise<string> {
  const run = async (): Promise<string> => {
    const { data } = await refreshClient.post<{ access: string }>("/auth/token/refresh/");
    if (!data?.access) throw new Error("Refresh javobida access token yo'q");
    // cookie boshqa (oddiy) user'niki bo'lib qolgan bo'lsa, admin sessiyasini davom ettirmaymiz
    const role = readRoleFromToken(data.access);
    if (!role || !STAFF_TOKEN_ROLES.includes(role)) throw new Error("Token admin roliga tegishli emas");
    return data.access;
  };

  // Bir nechta tab bir vaqtda refresh qilsa, refresh token rotatsiyasi tufayli biri yiqiladi.
  // Web Locks API so'rovlarni tablar orasida navbatga qo'yadi.
  if (typeof navigator !== "undefined" && "locks" in navigator && navigator.locks) {
    return navigator.locks.request("qalam-admin-token-refresh", run);
  }
  return run();
}

/**
 * Yangi access token oladi. Bir vaqtda 10 ta so'rov 401 olsa ham, refresh faqat BIR MARTA
 * chaqiriladi va hamma o'sha natijani kutadi (single-flight).
 */
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = requestNewAccessToken()
      .then((token) => {
        tokenStore.set(token);
        return token;
      })
      .catch((error: unknown) => {
        tokenStore.clear();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// ---------- Sessiya tugashi ----------

let sessionExpiredHandler: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  sessionExpiredHandler = handler;
}

// ---------- Interceptorlar ----------

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

const AUTH_ENDPOINTS = ["/auth/login/", "/auth/token/refresh/", "/auth/logout/"];

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => original?.url?.includes(path));

    if (error.response?.status !== 401 || !original || original._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    original._retry = true;

    let token: string;
    try {
      token = await refreshAccessToken();
    } catch {
      // refresh ham ishlamadi: sessiya tugagan
      sessionExpiredHandler?.();
      return Promise.reject(error);
    }

    original.headers.set("Authorization", `Bearer ${token}`);
    return api(original);
  },
);
