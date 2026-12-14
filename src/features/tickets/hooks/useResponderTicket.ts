"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useResponderTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, mensaje }: { id: string; mensaje: string }) =>
      ticketService.responder(id, mensaje),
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
