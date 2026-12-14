"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";
import type { ImagenAdjunta, RespuestaTicket, EstadoTicket } from "@/types/api.types";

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
      queryClient.invalidateQueries({ queryKey: ["tickets", "detalle", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      toast.success("Respuesta enviada");
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
