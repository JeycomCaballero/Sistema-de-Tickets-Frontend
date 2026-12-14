import { urlStreamTicket } from "./ticketService";
import { axiosClient } from "@/api/config/axiosClient";
import type { RespuestaTicket, EstadoTicket } from "@/types/api.types";

export interface EventoMensaje {
  respuesta: RespuestaTicket;
  estado: EstadoTicket;
}
export interface EventoEstado {
  id: string;
  estado: EstadoTicket;
}
export interface EventoEscribiendo {
  usuarioId: string;
  nombre: string;
}

export interface CallbacksStream {
  onMensaje?: (evento: EventoMensaje) => void;
  onEstado?: (evento: EventoEstado) => void;
  onEscribiendo?: (evento: EventoEscribiendo) => void;
}

export function avisarEscribiendo(ticketId: string): Promise<void> {
  return axiosClient.post(`/chat/ticket/${ticketId}/escribiendo`).then(() => undefined);
}

export function conectarStream(
  ticketId: string,
  obtenerToken: () => string | null,
  callbacks: CallbacksStream,
): () => void {
  if (typeof window === "undefined") return () => {};

  let fuente: EventSource | null = null;
  let cerrado = false;
  let reconectar: ReturnType<typeof setTimeout> | null = null;

  const abrir = () => {
    const token = obtenerToken();
    if (!token) return;
    fuente = new EventSource(urlStreamTicket(ticketId, token));

    fuente.addEventListener("mensaje", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as EventoMensaje;
        callbacks.onMensaje?.(datos);
      } catch {
      }
    });

    fuente.addEventListener("estado", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as EventoEstado;
        callbacks.onEstado?.(datos);
      } catch {
      }
    });

    fuente.addEventListener("escribiendo", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as EventoEscribiendo;
        callbacks.onEscribiendo?.(datos);
      } catch {
      }
    });

    fuente.onerror = () => {
      fuente?.close();
      fuente = null;
      if (!cerrado) {
        reconectar = setTimeout(abrir, 5_000);
      }
    };
  };

  abrir();

  return () => {
    cerrado = true;
    if (reconectar) clearTimeout(reconectar);
    fuente?.close();
    fuente = null;
  };
}
