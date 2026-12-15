"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { abrirChat } from "@/api/services/chatService";
import { useAuthStore } from "@/store/authStore";
import type { RespuestaTicket, TicketDetalle } from "@/types/api.types";

interface OpcionesChatStream {
  onEscribiendo?: (evento: { usuarioId: string; nombre: string }) => void;
}

/**
 * Escucha del chat en vivo: cada evento se aplica directo en la caché, sin
 * peticiones extra. El sondeo de 30 s de useDetalleTicket queda como red de
 * seguridad, no como camino principal.
 */
export function useChatStream(
  ticketId: string | null,
  opciones?: OpcionesChatStream,
) {
  const queryClient = useQueryClient();
  const alEscribirRef = useRef(opciones?.onEscribiendo);
  alEscribirRef.current = opciones?.onEscribiendo;

  useEffect(() => {
    if (!ticketId) return;
    const obtenerToken = () => useAuthStore.getState().accessToken;
    if (!obtenerToken()) return;

    const claveDetalle = ["tickets", "detalle", ticketId] as const;

    const actualizar = (
      cambiar: (antiguo: TicketDetalle) => TicketDetalle,
    ) => {
      if (queryClient.getQueryData(claveDetalle)) {
        queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) =>
          antiguo ? cambiar(antiguo) : antiguo,
        );
      } else {
        queryClient.invalidateQueries({ queryKey: claveDetalle });
      }
    };

    /** La confirmación definitiva sustituye cualquier copia pendiente (local
     *  del remitente o previa del servidor) del mismo autor y texto. */
    const sinCopiasPendientes = (
      respuestas: RespuestaTicket[],
      definitiva: RespuestaTicket,
    ) =>
      respuestas.filter(
        (r) =>
          !(
            r.pendiente &&
            r.autorId === definitiva.autorId &&
            r.mensaje === definitiva.mensaje
          ),
      );

    const chat = abrirChat(obtenerToken, {
      onPrevia: (ev) =>
        actualizar((antiguo) => ({
          ...antiguo,
          respuestas: [...antiguo.respuestas, ev.respuesta],
        })),

      onMensaje: (ev) =>
        actualizar((antiguo) => {
          const sinTemp = sinCopiasPendientes(
            antiguo.respuestas,
            ev.respuesta,
          );
          if (sinTemp.some((r) => r.id === ev.respuesta.id)) {
            return { ...antiguo, estado: ev.estado };
          }
          return {
            ...antiguo,
            estado: ev.estado,
            respuestas: [...sinTemp, ev.respuesta],
          };
        }),

      // La base no confirmó ese mensaje: la previa se retira del hilo.
      onRetiro: (ev) =>
        actualizar((antiguo) => ({
          ...antiguo,
          respuestas: antiguo.respuestas.filter((r) => r.id !== ev.id),
        })),

      onEstado: (ev) => {
        queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) =>
          antiguo ? { ...antiguo, estado: ev.estado } : antiguo,
        );
        queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "estadisticas"] });
      },

      onEscribiendo: (ev) => alEscribirRef.current?.(ev),

      onReconexion: () => {
        // Al volver la conexión: reentrada a la sala y resincronización del
        // hilo por si algo llegó mientras estábamos fuera.
        chat.unirse(ticketId).catch(() => {});
        queryClient.invalidateQueries({ queryKey: claveDetalle });
      },
    });

    // Entrar a la sala es oportuno: si el back está abajo, el rechazo se
    // calla (aquí nacían los "unhandledRejection" de consola) y la
    // resincronización la recoge el sondeo de 30 s.
    chat.unirse(ticketId).catch(() => {});

    return () => chat.cerrar();
  }, [ticketId, queryClient]);
}
