"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usuarioService } from "@/api/services/usuarioService";
import { traducirError } from "@/utils/helpers/error-messages";
import type { Rol } from "@/types/api.types";

export function useCambiarRol() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, rol }: { id: string; rol: Rol }) =>
      usuarioService.cambiarRol(id, rol),
    onSuccess: (usuario) => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success(
        usuario.rol === "admin"
          ? `${usuario.nombre} ahora es administrador`
          : `${usuario.nombre} ahora es cliente`,
      );
    },
    onError: (error) => {
      toast.error(traducirError(error));
    },
  });
}
