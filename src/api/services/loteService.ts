import { axiosClient } from "../config/axiosClient";
import type { ResultadoLote } from "@/types/api.types";

export const loteService = {
  correr: async (): Promise<ResultadoLote[]> => {
    const { data } = await axiosClient.post<ResultadoLote[]>(
      "/clasificador/lote",
    );
    return data;
  },
};
