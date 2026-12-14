"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError, logTecnico } from "@/utils/helpers/error-messages";
import type { ImagenAdjunta } from "@/types/api.types";

export function useSubirImagen() {
  return useMutation({
    mutationFn: ({ id, archivo }: { id: string; archivo: File }) =>
      ticketService.subirImagen(id, archivo),
    onError: (error) => {
      logTecnico("Fallo la subida de imagen del chat", error);
      toast.error(traducirError(error));
    },
  });
}

export type { ImagenAdjunta };
