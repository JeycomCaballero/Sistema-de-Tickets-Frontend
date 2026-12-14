import { axiosClient } from "../config/axiosClient";
import type {
  EjecucionLote,
  ResultadoAnalisis,
} from "@/types/api.types";

export const loteService = {
  correr: async (): Promise<EjecucionLote> => {
    const { data } = await axiosClient.post<EjecucionLote>(
      "/clasificador/lote",
    );
    return data;
  },

  procesarArchivo: async (archivo: File): Promise<EjecucionLote> => {
    const formulario = new FormData();
    formulario.append("archivo", archivo);
    const { data } = await axiosClient.post<EjecucionLote>(
      "/clasificador/lote/archivo",
      formulario,
      { timeout: 300_000 },
    );
    return data;
  },

  ultimo: async (): Promise<EjecucionLote> => {
    const { data } = await axiosClient.get<EjecucionLote>(
      "/clasificador/lote/ultimo",
    );
    return data;
  },

  analizar: async (texto: string): Promise<ResultadoAnalisis> => {
    const { data } = await axiosClient.post<ResultadoAnalisis>(
      "/clasificador/analizar",
      { texto },
    );
    return data;
  },
};
