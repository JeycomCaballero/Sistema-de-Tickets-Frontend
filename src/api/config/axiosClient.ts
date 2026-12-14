"use client";

import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/store/authStore";
import { getUrlApi } from "./api-config";

export const axiosClient = axios.create({
  baseURL: getUrlApi(),
  timeout: 30_000,
});

let refrescoEnCurso: Promise<boolean> | null = null;
let redirigidoAlLogin = false;

axiosClient.interceptors.request.use((config) => {
  config.baseURL = getUrlApi();
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refrescarSesion(): Promise<boolean> {
  const { refreshToken, actualizarTokens, logout } = useAuthStore.getState();
  if (!refreshToken) return false;

  try {
    const { data } = await axios.post(`${getUrlApi()}/auth/refresh`, {
      refreshToken,
    });
    actualizarTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    logout();
    if (typeof window !== "undefined" && !redirigidoAlLogin) {
      redirigidoAlLogin = true;
      window.location.href = "/auth?mode=login";
    }
    return false;
  }
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (
    error: AxiosError & { config?: InternalAxiosRequestConfig & { _reintentado?: boolean } },
  ) => {
    const original = error.config;
    const esRutaAuth = original?.url?.includes("/auth/");

    if (
      error.response?.status === 401 &&
      original &&
      !original._reintentado &&
      !esRutaAuth &&
      typeof window !== "undefined"
    ) {
      original._reintentado = true;

      if (!refrescoEnCurso) {
        refrescoEnCurso = refrescarSesion().finally(() => {
          refrescoEnCurso = null;
        });
      }

      const refrescoOk = await refrescoEnCurso;
      if (refrescoOk) {
        original.headers.Authorization = `Bearer ${useAuthStore.getState().accessToken}`;
        return axiosClient(original);
      }
    }

    return Promise.reject(error);
  },
);
