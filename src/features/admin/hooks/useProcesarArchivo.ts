"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { loteService } from "@/api/services/loteService";
import { traducirError, logTecnico } from "@/utils/helpers/error-messages";

export function useProcesarArchivo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loteService.procesarArchivo,
    onSuccess: (ejecucion) => {
      queryClient.invalidateQueries({ queryKey: ["lote", "ultimo"] });
      queryClient.invalidateQueries({ queryKey: ["tickets", "estadisticas"] });
      toast.success(
        `Archivo procesado: ${ejecucion.total} tickets clasificados`,
      );
    },
    onError: (error) => {
      logTecnico("Fallo la carga masiva desde archivo", error);
      toast.error(traducirError(error));
    },
  });
}
