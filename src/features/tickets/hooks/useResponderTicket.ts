"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";
import type { ImagenAdjunta, RespuestaTicket, EstadoTicket, TicketDetalle } from "@/types/api.types";

interface VariablesResponder {
  id: string;
  mensaje: string;
  imagenes?: File[];
}

export function useResponderTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      mensaje,
      imagenes,
    }: VariablesResponder): Promise<{ respuesta: RespuestaTicket; estado: EstadoTicket }> => {
      let adjuntas: ImagenAdjunta[] | undefined;
      if (imagenes && imagenes.length > 0) {
        adjuntas = await Promise.all(
          imagenes.map((archivo) => ticketService.subirImagen(id, archivo)),
        );
      }
      return ticketService.responder(id, mensaje, adjuntas);
    },
    onSuccess: (datos, variables) => {
      const claveDetalle = ["tickets", "detalle", variables.id] as const;
      if (queryClient.getQueryData(claveDetalle)) {
        queryClient.setQueryData<TicketDetalle>(claveDetalle, (antiguo) => {
          if (!antiguo) return antiguo;
          if (antiguo.respuestas.some((r) => r.id === datos.respuesta.id)) return antiguo;
          return {
            ...antiguo,
            estado: datos.estado,
            respuestas: [...antiguo.respuestas, datos.respuesta],
          };
        });
      } else {
        queryClient.invalidateQueries({ queryKey: claveDetalle });
      }
      queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      toast.success("Respuesta enviada");
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
