import { io, type Socket } from "socket.io-client";
import type {
  ImagenAdjunta,
  RespuestaTicket,
  EstadoTicket,
} from "@/types/api.types";

/** Base del back: de http://host:puerto/api a http://host:puerto (el
 *  WebSocket no cuelga del prefijo REST, sino del namespace /chat). */
function urlSocket(): string {
  const api = process.env.NEXT_PUBLIC_API_URL ?? "";
  return api.replace(/\/api\/?$/, "");
}

export interface EventoPrevia {
  respuesta: RespuestaTicket;
}
export interface EventoMensaje {
  respuesta: RespuestaTicket;
  estado: EstadoTicket;
}
export interface EventoRetiro {
  ticketId: string;
  id: string;
}
export interface EventoEstado {
  id: string;
  estado: EstadoTicket;
}
export interface EventoEscribiendo {
  usuarioId: string;
  nombre: string;
}

export type RespuestaAck =
  | { ok: true; respuesta: RespuestaTicket; estado: EstadoTicket }
  | { ok: false; error: string };

export interface CallbacksChat {
  onPrevia?: (evento: EventoPrevia) => void;
  onMensaje?: (evento: EventoMensaje) => void;
  onRetiro?: (evento: EventoRetiro) => void;
  onEstado?: (evento: EventoEstado) => void;
  onEscribiendo?: (evento: EventoEscribiendo) => void;
  /** Se dispara al recuperar la conexión tras una caída: el que escucha
   *  reentra a la sala y resincroniza el hilo. */
  onReconexion?: () => void;
}

export interface ConexionChat {
  unirse(ticketId: string): Promise<RespuestaAck>;
  enviar(
    ticketId: string,
    mensaje: string,
    imagenes?: ImagenAdjunta[] | null,
  ): Promise<RespuestaAck>;
  escribiendo(ticketId: string): void;
  cerrar(): void;
}

/** Marca con la que el hook de envío sabe que debe usar el respaldo REST. */
export const SIN_SOCKET = "SOCKET_NO_DISPONIBLE";

/** Techo de espera de la confirmación: generoso porque el guardado en la
 *  base remota puede ser lento — si el mensaje llega al hilo por el evento
 *  en vivo, un fallo de ack a los 10 s sería un error falso. */
const MS_CONFIRMACION = 15_000;
/** Margen antes de caer al respaldo REST: ni tan corto que moleste en una
 *  reconexión normal, ni tan largo que el error tarde en verse. */
const MS_ESPERA_CONEXION = 3_000;

function emitirConAck<T>(
  socket: Socket,
  evento: string,
  cuerpo: unknown,
): Promise<T> {
  return new Promise((resolve, reject) => {
    socket
      .timeout(MS_CONFIRMACION)
      .emit(evento, cuerpo, (fallo: Error | null, respuesta: unknown) => {
        if (fallo) reject(new Error("El servidor no confirmó el mensaje"));
        else resolve(respuesta as T);
      });
  });
}

function esperarConexion(socket: Socket, ms: number): Promise<boolean> {
  if (socket.connected) return Promise.resolve(true);
  return new Promise((resolve) => {
    const alConectar = () => {
      clearTimeout(madruga);
      resolve(true);
    };
    const madruga = setTimeout(() => {
      socket.off("connect", alConectar);
      resolve(false);
    }, ms);
    socket.once("connect", alConectar);
  });
}

/**
 * Chat en vivo sobre WebSocket (socket.io): un canal persistente y
 * bidireccional con latido y reconexión automática. La velocidad viene del
 * orden de los eventos: el servidor difunde el mensaje validado de inmediato
 * (previa) y la confirmación definitiva llega cuando la base responde.
 */
export function abrirChat(
  obtenerToken: () => string | null,
  callbacks: CallbacksChat,
): ConexionChat {
  const socket = io(urlSocket() + "/chat", {
    auth: { token: obtenerToken() ?? "" },
    reconnection: true,
    reconnectionDelay: 500,
    reconnectionDelayMax: 10_000,
  });

  let primeraConexion = true;
  socket.on("connect", () => {
    if (primeraConexion) {
      primeraConexion = false;
      return;
    }
    callbacks.onReconexion?.();
  });

  // El token de acceso rota: cada intento de reconexión lo toma fresco para
  // no rebotar por siempre con uno vencido.
  socket.on("reconnect_attempt", () => {
    socket.auth = { token: obtenerToken() ?? "" };
  });

  socket.on("previa", (evento: EventoPrevia) => callbacks.onPrevia?.(evento));
  socket.on("mensaje", (evento: EventoMensaje) => callbacks.onMensaje?.(evento));
  socket.on("retirar", (evento: EventoRetiro) => callbacks.onRetiro?.(evento));
  socket.on("estado", (evento: EventoEstado) => callbacks.onEstado?.(evento));
  socket.on("escribiendo", (evento: EventoEscribiendo) =>
    callbacks.onEscribiendo?.(evento),
  );

  const conexion: ConexionChat = {
    unirse: (ticketId) =>
      emitirConAck<RespuestaAck>(socket, "unirse", { ticketId }),

    enviar: async (ticketId, mensaje, imagenes) => {
      // Puede estar en plena reconexión: margen corto antes del respaldo REST.
      const conecto = await esperarConexion(socket, MS_ESPERA_CONEXION);
      if (!conecto) throw new Error(SIN_SOCKET);
      return emitirConAck<RespuestaAck>(socket, "mensaje", {
        ticketId,
        mensaje,
        imagenes,
      });
    },

    escribiendo: (ticketId) => {
      if (socket.connected) socket.emit("escribiendo", { ticketId });
    },

    cerrar: () => {
      socket.removeAllListeners();
      socket.close();
      if (conexionActual === conexion) conexionActual = null;
    },
  };

  conexionActual = conexion;
  return conexion;
}

let conexionActual: ConexionChat | null = null;

/** La conversación abierta, si la hay (para enviar sin abrir otra). */
export function conexionChat(): ConexionChat | null {
  return conexionActual;
}

/** Aviso de escritura por el canal abierto: sin petición HTTP por señal. */
export function avisarEscribiendo(ticketId: string): void {
  conexionActual?.escribiendo(ticketId);
}
