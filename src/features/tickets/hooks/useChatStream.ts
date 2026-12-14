"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { conectarStream } from "@/api/services/chatService";
import { useAuthStore } from "@/store/authStore";

export function useChatStream(ticketId: string | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!ticketId) return;
    const obtenerToken = () => useAuthStore.getState().accessToken;
    if (!obtenerToken()) return;

    const desconectar = conectarStream(ticketId, obtenerToken, {
      onMensaje: () => {
        queryClient.invalidateQueries({ queryKey: ["tickets", "detalle", ticketId] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      },
      onEstado: () => {
        queryClient.invalidateQueries({ queryKey: ["tickets", "detalle", ticketId] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
        queryClient.invalidateQueries({ queryKey: ["tickets", "estadisticas"] });
      },
    });

    return () => {
      desconectar();
    };
  }, [ticketId, queryClient]);
}
