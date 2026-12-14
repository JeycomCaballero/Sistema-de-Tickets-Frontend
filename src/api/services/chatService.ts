import { urlStreamTicket } from "./ticketService";
import type { RespuestaTicket } from "@/types/api.types";

export interface EventoMensaje {
  respuesta: RespuestaTicket;
  estado: string;
}
export interface EventoEstado {
  id: string;
  estado: string;
}

export interface CallbacksStream {
  onConectado?: (info: { ticketId: string }) => void;
  onMensaje?: (evento: EventoMensaje) => void;
  onEstado?: (evento: EventoEstado) => void;
  onError?: () => void;
}

export function conectarStream(
  ticketId: string,
  token: string,
  callbacks: CallbacksStream,
): () => void {
  if (typeof window === "undefined") return () => {};

  const url = urlStreamTicket(ticketId, token);
  let fuente: EventSource | null = null;
  let cerrado = false;
  let reconectar: ReturnType<typeof setTimeout> | null = null;

  const abrir = () => {
    fuente = new EventSource(url);

    fuente.addEventListener("conectado", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as { ticketId: string };
        callbacks.onConectado?.(datos);
      } catch {
        /* ignore */
      }
    });

    fuente.addEventListener("mensaje", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as EventoMensaje;
        callbacks.onMensaje?.(datos);
      } catch {
        /* ignore */
      }
    });

    fuente.addEventListener("estado", (e) => {
      try {
        const datos = JSON.parse((e as MessageEvent).data) as EventoEstado;
        callbacks.onEstado?.(datos);
      } catch {
        /* ignore */
      }
    });

    fuente.onerror = () => {
      callbacks.onError?.();
      fuente?.close();
      fuente = null;
      if (!cerrado) {
        reconectar = setTimeout(abrir, 3_000);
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
