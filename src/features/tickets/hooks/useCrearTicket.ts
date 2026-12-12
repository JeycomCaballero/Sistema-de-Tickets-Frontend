"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useCrearTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ticketService.crear,
    onSuccess: (respuesta) => {
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      toast.success("Ticket clasificado por la IA", {
        description: respuesta.clasificacion.motivo,
      });
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
