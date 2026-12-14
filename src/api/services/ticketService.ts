import { axiosClient } from "../config/axiosClient";
import { getUrlApi } from "../config/api-config";
import type {
  EstadoTicket,
  EstadisticasTickets,
  ImagenAdjunta,
  OrigenTicket,
  RespuestaCrearTicket,
  RespuestaTicket,
  Ticket,
  TicketDetalle,
} from "@/types/api.types";

export interface FiltrosTickets {
  estado?: EstadoTicket;
  prioridad?: "alta" | "normal";
  categoria?: "acceso" | "facturacion" | "falla_tecnica" | "otro";
  revision?: boolean;
  q?: string;
  origen?: OrigenTicket;
}

function apiOrigin(): string {
  return getUrlApi().replace(/\/api\/?$/, "");
}

export function urlImagen(rel: string): string {
  if (/^https?:\/\//i.test(rel)) return rel;
  return `${apiOrigin()}${rel.startsWith("/") ? "" : "/"}${rel}`;
}

export function urlStreamTicket(ticketId: string, token: string): string {
  return `${apiOrigin()}/chat/ticket/${ticketId}/stream?token=${encodeURIComponent(token)}`;
}

export const ticketService = {
  crear: async (payload: {
    titulo?: string;
    texto: string;
  }): Promise<RespuestaCrearTicket> => {
    const { data } = await axiosClient.post<RespuestaCrearTicket>(
      "/tickets",
      payload,
    );
    return data;
  },

  mios: async (): Promise<Ticket[]> => {
    const { data } = await axiosClient.get<Ticket[]>("/tickets/mios");
    return data;
  },

  todos: async (filtros?: FiltrosTickets): Promise<Ticket[]> => {
    const { data } = await axiosClient.get<Ticket[]>("/tickets", {
      params: filtros,
    });
    return data;
  },

  detalle: async (id: string): Promise<TicketDetalle> => {
    const { data } = await axiosClient.get<TicketDetalle>(`/tickets/${id}`);
    return data;
  },

  actualizar: async (
    id: string,
    cambios: { estado?: EstadoTicket; atendidoManual?: boolean },
  ): Promise<Ticket> => {
    const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}`, cambios);
    return data;
  },

  cerrar: async (id: string): Promise<Ticket> => {
    const { data } = await axiosClient.post<Ticket>(`/tickets/${id}/cerrar`);
    return data;
  },

  responder: async (
    id: string,
    mensaje: string,
    imagenes?: ImagenAdjunta[],
  ): Promise<{ respuesta: RespuestaTicket; estado: EstadoTicket }> => {
    const { data } = await axiosClient.post(`/tickets/${id}/respuestas`, {
      mensaje,
      imagenes: imagenes && imagenes.length > 0 ? imagenes : undefined,
    });
    return data;
  },

  subirImagen: async (id: string, archivo: File): Promise<ImagenAdjunta> => {
    const formulario = new FormData();
    formulario.append("imagen", archivo);
    const { data } = await axiosClient.post<ImagenAdjunta>(
      `/tickets/${id}/imagenes`,
      formulario,
      { timeout: 60_000 },
    );
    return data;
  },

  reporteCsv: async (filtros?: FiltrosTickets): Promise<Blob> => {
    const respuesta = await axiosClient.get("/tickets/reporte", {
      params: filtros,
      responseType: "blob",
    });
    return respuesta.data as Blob;
  },

  estadisticas: async (): Promise<EstadisticasTickets> => {
    const { data } = await axiosClient.get<EstadisticasTickets>(
      "/tickets/estadisticas",
    );
    return data;
  },
};
