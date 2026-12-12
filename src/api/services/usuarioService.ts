import { axiosClient } from "../config/axiosClient";
import type { UsuarioAdmin } from "@/types/api.types";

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
};
