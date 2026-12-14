import { axiosClient } from "../config/axiosClient";
import type { Rol, UsuarioAdmin } from "@/types/api.types";

export const usuarioService = {
  listar: async (): Promise<UsuarioAdmin[]> => {
    const { data } = await axiosClient.get<UsuarioAdmin[]>("/usuarios");
    return data;
  },

  alternarActivo: async (id: string): Promise<UsuarioAdmin> => {
    const { data } = await axiosClient.patch<UsuarioAdmin>(
      `/usuarios/${id}/activo`,
    );
    return data;
  },

  cambiarRol: async (id: string, rol: Rol): Promise<UsuarioAdmin> => {
    const { data } = await axiosClient.patch<UsuarioAdmin>(
      `/usuarios/${id}/rol`,
      { rol },
    );
    return data;
  },
};
