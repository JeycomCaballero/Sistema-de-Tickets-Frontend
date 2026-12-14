"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { loteService } from "@/api/services/loteService";
import { traducirError, logTecnico } from "@/utils/helpers/error-messages";

export function useCorrerLote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loteService.correr,
    onSuccess: (ejecucion) => {
      queryClient.invalidateQueries({ queryKey: ["lote", "ultimo"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "estadisticas"] });
      toast.success(`Lote procesado: ${ejecucion.total} tickets clasificados`);
    },
    onError: (error) => {
      logTecnico("Fallo la ejecucion del lote", error);
      toast.error(traducirError(error));
    },
  });
}
