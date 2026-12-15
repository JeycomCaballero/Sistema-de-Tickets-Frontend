"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { conexionChat, SIN_SOCKET } from "@/api/services/chatService";
import { traducirError } from "@/utils/helpers/error-messages";
import { useAuthStore } from "@/store/authStore";
import type {
  ImagenAdjunta,
  RespuestaTicket,
  EstadoTicket,
  TicketDetalle,
} from "@/types/api.types";

interface VariablesResponder {
  id: string;
  mensaje: string;
  imagenes?: File[];
}

/**
 * Envío optimista: el mensaje entra al hilo AL INSTANTE con un id local
 * ("local-…") y semitransparente; cuando responde el servidor se reemplaza
 * por la copia real. Si falla, el hilo vuelve a su estado previo y la caja
 * de texto recupera lo escrito para que no se pierda nada.
 */
export function useResponderTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      mensaje,
      imagenes,
    }: VariablesResponder): Promise<{
      respuesta: RespuestaTicket;
      estado: EstadoTicket;
    }> => {
      let adjuntas: ImagenAdjunta[] | undefined;
      if (imagenes && imagenes.length > 0) {
        adjuntas = await Promise.all(
          imagenes.map((archivo) => ticketService.subirImagen(id, archivo)),
        );
      }
      // Camino principal: el WebSocket abierto — una conexión persistente,
      // sin aperturas HTTP por mensaje. Respaldo: REST clásico si el socket
      // lleva caído más de unos segundos.
      const chat = conexionChat();
      if (chat) {
        try {
          const ack = await chat.enviar(id, mensaje, adjuntas ?? null);
          if (!ack.ok) throw new Error(ack.error);
          return { respuesta: ack.respuesta, estado: ack.estado };
        } catch (error) {
          if ((error as Error).message !== SIN_SOCKET) throw error;
        }
      }
      return ticketService.responder(id, mensaje, adjuntas);
    },

    onMutate: async (variables) => {
      const claveDetalle = ["tickets", "detalle", variables.id] as const;
      // Cancela refetches en curso para que no pisen el mensaje optimista.
      await queryClient.cancelQueries({ queryKey: claveDetalle });
      const previo = queryClient.getQueryData<TicketDetalle>(claveDetalle);
      const usuario = useAuthStore.getState().user;

      queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) => {
        if (!antiguo) return antiguo;
        const temporal: RespuestaTicket = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          ticketId: variables.id,
          autorId: usuario?.id ?? null,
          autorNombre: usuario?.nombre ?? "Tú",
          esStaff: usuario?.rol === "admin",
          mensaje: variables.mensaje,
          imagenes: null,
          creadoEn: new Date().toISOString(),
          pendiente: true,
        };
        return { ...antiguo, respuestas: [...antiguo.respuestas, temporal] };
      });

      return { previo };
    },

    onSuccess: (datos, variables) => {
      const claveDetalle = ["tickets", "detalle", variables.id] as const;
      queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) => {
        if (!antiguo) return antiguo;
        // Fuera la copia optimista y cualquier previa del servidor con el
        // mismo contenido; el id real nunca se duplica.
        const sinTemporal = antiguo.respuestas.filter(
          (r) =>
            !(
              r.pendiente &&
              r.autorId === datos.respuesta.autorId &&
              r.mensaje === datos.respuesta.mensaje
            ),
        );
        if (sinTemporal.some((r) => r.id === datos.respuesta.id)) {
          return { ...antiguo, estado: datos.estado };
        }
        return {
          ...antiguo,
          estado: datos.estado,
          respuestas: [...sinTemporal, datos.respuesta],
        };
      });
      // El hilo ya quedó al día arriba: solo refrescan los contadores.
      queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
    },

    onError: (error, variables) => {
      const claveDetalle = ["tickets", "detalle", variables.id] as const;
      const usuario = useAuthStore.getState().user;

      // Caso raro pero real: el guardado tardó más que la confirmación
      // (base lenta) y el evento en vivo ya puso el mensaje REAL en el hilo.
      // No es un fallo: retirarlo sería mentirle al usuario.
      const detalle = queryClient.getQueryData<TicketDetalle>(claveDetalle);
      const yaLlego = detalle?.respuestas.some(
        (r) =>
          !r.pendiente &&
          r.autorId === (usuario?.id ?? null) &&
          r.mensaje === variables.mensaje,
      );
      if (yaLlego) return;

      // Retirar SOLO la copia pendiente de este envío: restaurar la foto
      // antigua borraría mensajes ajenos que llegaron mientras tanto.
      queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) =>
        antiguo
          ? {
              ...antiguo,
              respuestas: antiguo.respuestas.filter(
                (r) =>
                  !(
                    r.pendiente &&
                    r.autorId === (usuario?.id ?? null) &&
                    r.mensaje === variables.mensaje
                  ),
              ),
            }
          : antiguo,
      );
      toast.error(traducirError(error));
    },
  });
}
