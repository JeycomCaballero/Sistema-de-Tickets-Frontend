import axios, { AxiosError } from "axios";
import { useAuthStore } from "@/store/authStore";

export function getUrlApi(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
}

export const axiosClient = axios.create({
  baseURL: getUrlApi(),
  timeout: 20_000,
});

axiosClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let redirigiendoALogin = false;

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const esRutaAuth = error.config?.url?.includes("/auth/");

    if (
      error.response?.status === 401 &&
      !esRutaAuth &&
      typeof window !== "undefined"
    ) {
      useAuthStore.getState().logout();
      if (!redirigiendoALogin) {
        redirigiendoALogin = true;
        window.location.href = "/auth?mode=login";
      }
    }

    return Promise.reject(error);
  },
);
