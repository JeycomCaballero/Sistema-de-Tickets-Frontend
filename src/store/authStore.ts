import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Usuario } from "@/types/api.types";

interface AuthState {
  token: string | null;
  user: Usuario | null;

  login: (user: Usuario, token: string) => void;
  logout: () => void;
  sincronizarUser: (user: Usuario) => void;
  tieneAlgunRol: (...roles: string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      login: (user, token) => set({ user, token }),

      logout: () => set({ user: null, token: null }),

      sincronizarUser: (user) => set({ user }),

      tieneAlgunRol: (...rolesBuscados) => {
        const rol = get().user?.rol;
        if (!rol) return false;
        return rolesBuscados.includes(rol);
      },
    }),
    {
      name: "ticketflow-auth",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    },
  ),
);
