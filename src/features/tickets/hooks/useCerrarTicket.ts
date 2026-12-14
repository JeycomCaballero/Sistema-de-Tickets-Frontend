"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useCerrarTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => ticketService.cerrar(id),
    onSuccess: (_datos, id) => {
      queryClient.invalidateQueries({ queryKey: ["tickets", "detalle", id] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      toast.success("Ticket marcado como resuelto");
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
