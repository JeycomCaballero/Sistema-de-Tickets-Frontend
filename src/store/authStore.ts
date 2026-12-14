"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Rol, Usuario } from "@/types/api.types";

interface EstadoAuth {
  accessToken: string | null;
  refreshToken: string | null;
  user: Usuario | null;
  login: (usuario: Usuario, accessToken: string, refreshToken: string) => void;
  actualizarTokens: (accessToken: string, refreshToken: string) => void;
  sincronizarUser: (usuario: Usuario) => void;
  logout: () => void;
  tieneAlgunRol: (...roles: Rol[]) => boolean;
}

export const useAuthStore = create<EstadoAuth>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      login: (usuario, accessToken, refreshToken) =>
        set({ user: usuario, accessToken, refreshToken }),
      actualizarTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
      sincronizarUser: (usuario) => set({ user: usuario }),
      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null }),
      tieneAlgunRol: (...roles) => {
        const rol = get().user?.rol;
        return Boolean(rol && roles.includes(rol));
      },
    }),
    {
      name: "ticketflow-auth",
      partialize: (estado) => ({
        accessToken: estado.accessToken,
        refreshToken: estado.refreshToken,
        user: estado.user,
      }),
    },
  ),
);
