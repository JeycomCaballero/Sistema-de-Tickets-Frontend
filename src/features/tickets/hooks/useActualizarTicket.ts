"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ticketService } from "@/api/services/ticketService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useActualizarTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      cambios,
    }: {
      id: string;
      cambios: { estado?: "abierto" | "en_proceso" | "resuelto"; atendidoManual?: boolean };
    }) => ticketService.actualizar(id, cambios),
    onSuccess: (_datos, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tickets", "detalle", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "mios"] });
      toast.success("Ticket actualizado");
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
