import { axiosClient } from "../config/axiosClient";
import type {
  EstadoTicket,
  EstadisticasTickets,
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
  ): Promise<{ respuesta: RespuestaTicket; estado: EstadoTicket }> => {
    const { data } = await axiosClient.post(`/tickets/${id}/respuestas`, {
      mensaje,
    });
    return data;
  },

  estadisticas: async (): Promise<EstadisticasTickets> => {
    const { data } = await axiosClient.get<EstadisticasTickets>(
      "/tickets/estadisticas",
    );
    return data;
  },
};
