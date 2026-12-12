"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usuarioService } from "@/api/services/usuarioService";
import { traducirError } from "@/utils/helpers/error-messages";

export function useAlternarActivo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usuarioService.alternarActivo,
    onSuccess: (usuario) => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success(
        usuario.activo
          ? "Cuenta reactivada: " + usuario.email
          : "Cuenta desactivada: " + usuario.email,
      );
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
