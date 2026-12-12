"use client";

import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { usuarioService } from "@/api/services/usuarioService";
import { useAlternarActivo } from "../hooks/useAlternarActivo";
import { formatearFecha } from "@/utils/formatters/dateFormatter";

export function UsuariosView() {
  const { data: usuarios, isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: usuarioService.listar,
  });
  const alternar = useAlternarActivo();

  return (
    <section className="rounded-xl border border-stone-200 bg-white shadow-sm">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-stone-300" aria-hidden />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 font-mono text-xs uppercase tracking-widest text-stone-500">
              <tr>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Creado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {(usuarios ?? []).map((usuario) => (
                <tr key={usuario.id} className="hover:bg-stone-50/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-900">{usuario.nombre}</p>
                    <p className="text-xs text-stone-400">{usuario.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        usuario.rol === "admin"
                          ? "bg-brand-default/10 text-brand-default"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {usuario.rol}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium ${
                        usuario.activo ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {usuario.activo ? "Activo" : "Desactivado"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-400">
                    {formatearFecha(usuario.creadoEn)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={alternar.isPending}
                      onClick={() => alternar.mutate(usuario.id)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors disabled:opacity-50 ${
                        usuario.activo
                          ? "border-red-200 text-red-600 hover:bg-red-50"
                          : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                      }`}
                    >
                      {usuario.activo ? "Desactivar" : "Reactivar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
