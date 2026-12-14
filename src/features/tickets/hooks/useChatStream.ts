"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { conectarStream } from "@/api/services/chatService";
import { useAuthStore } from "@/store/authStore";
import type { RespuestaTicket, TicketDetalle } from "@/types/api.types";

interface OpcionesChatStream {
  onEscribiendo?: (evento: { usuarioId: string; nombre: string }) => void;
}

export function useChatStream(ticketId: string | null, opciones?: OpcionesChatStream) {
  const queryClient = useQueryClient();
  const alEscribirRef = useRef(opciones?.onEscribiendo);
  alEscribirRef.current = opciones?.onEscribiendo;

  useEffect(() => {
    if (!ticketId) return;
    const obtenerToken = () => useAuthStore.getState().accessToken;
    if (!obtenerToken()) return;

    const claveDetalle = ["tickets", "detalle", ticketId] as const;

    const aplicarRespuesta = (respuesta: RespuestaTicket, estado: TicketDetalle["estado"]) => {
      if (queryClient.getQueryData(claveDetalle)) {
        queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) => {
          if (!antiguo) return antiguo;
          if (antiguo.respuestas.some((r) => r.id === respuesta.id)) return antiguo;
          return {
            ...antiguo,
            estado,
            respuestas: [...antiguo.respuestas, respuesta],
          };
        });
      } else {
        queryClient.invalidateQueries({ queryKey: claveDetalle });
      }
    };

    const desconectar = conectarStream(ticketId, obtenerToken, {
      onMensaje: (ev) => {
        aplicarRespuesta(ev.respuesta, ev.estado);
      },
      onEstado: (ev) => {
        queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) =>
          antiguo ? { ...antiguo, estado: ev.estado } : antiguo,
        );
        queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "estadisticas"] });
      },
      onEscribiendo: (ev) => alEscribirRef.current?.(ev),
    });

    return () => {
      desconectar();
    };
  }, [ticketId, queryClient]);
}
