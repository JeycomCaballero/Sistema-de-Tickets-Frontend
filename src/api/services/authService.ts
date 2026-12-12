import { axiosClient } from "../config/axiosClient";
import type { Usuario } from "@/types/api.types";

export interface RespuestaAuth {
  token: string;
  usuario: Usuario;
}

export interface PayloadRegistro {
  email: string;
  nombre: string;
  password: string;
}

export interface PerfilJwt {
  sub: string;
  email: string;
  nombre: string;
  rol: Usuario["rol"];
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
    const { data } = await axiosClient.get<PerfilJwt>("/auth/perfil");
    return {
      id: data.sub,
      email: data.email,
      nombre: data.nombre,
      rol: data.rol,
    };
  },
};
