import { axiosClient } from "../config/axiosClient";
import type { Usuario } from "@/types/api.types";

export interface RespuestaAuth {
  accessToken: string;
  refreshToken: string;
  usuario: Usuario;
}

export interface PayloadRegistro {
  email: string;
  nombre: string;
  password: string;
}

export const authService = {
  login: async (email: string, password: string): Promise<RespuestaAuth> => {
    const { data } = await axiosClient.post<RespuestaAuth>("/auth/login", {
      email,
      password,
    });
    return data;
  },

  registro: async (payload: PayloadRegistro): Promise<RespuestaAuth> => {
    const { data } = await axiosClient.post<RespuestaAuth>(
      "/auth/registro",
      payload,
    );
    return data;
  },

  perfil: async (): Promise<Usuario> => {
    const { data } = await axiosClient.get<Usuario>("/auth/perfil");
    return data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await axiosClient.post("/auth/logout", { refreshToken }).catch(() => undefined);
  },
};
