import { axiosClient } from "../config/axiosClient";
import type {
  EstadoTicket,
  RespuestaCrearTicket,
  Ticket,
} from "@/types/api.types";

export interface FiltrosTickets {
  estado?: EstadoTicket;
  prioridad?: "alta" | "normal";
  revision?: boolean;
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

  actualizar: async (
    id: string,
    cambios: { estado?: EstadoTicket; atendidoManual?: boolean },
  ): Promise<Ticket> => {
    const { data } = await axiosClient.patch<Ticket>(`/tickets/${id}`, cambios);
    return data;
  },
};
