"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { loteService } from "@/api/services/loteService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useCorrerLote() {
  return useMutation({
    mutationFn: loteService.correr,
    onSuccess: (resultados) => {
      const enRevision = resultados.filter((r) => r.revision).length;
      toast.success("Lote procesado: " + resultados.length + " tickets", {
        description:
          enRevision > 0
            ? enRevision + " quedaron en revisión humana"
            : "Ninguno requiere revisión humana",
      });
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
