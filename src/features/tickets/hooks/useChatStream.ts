"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { conectarStream } from "@/api/services/chatService";
import { useAuthStore } from "@/store/authStore";

export type EstadoStream = "desconectado" | "conectando" | "conectado";

export function useChatStream(ticketId: string | null) {
  const queryClient = useQueryClient();
  const [estado, setEstado] = useState<EstadoStream>("desconectado");

  useEffect(() => {
    if (!ticketId) return;
    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    setEstado("conectando");
    const desconectar = conectarStream(ticketId, token, {
      onConectado: () => setEstado("conectado"),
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
      onError: () => setEstado("desconectado"),
    });

    return () => {
      desconectar();
      setEstado("desconectado");
    };
  }, [ticketId, queryClient]);

  return estado;
}
