"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { loteService } from "@/api/services/loteService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useAnalizar() {
  return useMutation({
    mutationFn: (texto: string) => loteService.analizar(texto),
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
