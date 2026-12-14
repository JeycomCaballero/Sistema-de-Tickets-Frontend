"use client";

import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { usuarioService } from "@/api/services/usuarioService";
import { useAlternarActivo } from "../hooks/useAlternarActivo";
import { useCambiarRol } from "../hooks/useCambiarRol";
import { formatearFecha } from "@/utils/formatters/dateFormatter";
import { useAuthStore } from "@/store/authStore";

export function UsuariosView() {
  const { data: usuarios, isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: usuarioService.listar,
  });
  const alternar = useAlternarActivo();
  const cambiarRol = useCambiarRol();
  const yo = useAuthStore((s) => s.user);

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      ) : (
        <div className="scrollbar-fina overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <caption className="sr-only">Usuarios registrados</caption>
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Usuario</th>
                <th scope="col" className="px-4 py-3 font-medium">Rol</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                <th scope="col" className="px-4 py-3 font-medium">Registrado</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(usuarios ?? []).map((usuario) => {
                const soyYo = usuario.id === yo?.id;
                return (
                  <tr key={usuario.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {usuario.nombre}
                        {soyYo && (
                          <span className="ml-2 text-xs text-slate-400">(tú)</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">{usuario.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Rol de ${usuario.nombre}`}
                        className="input-base select-base w-auto py-1.5 text-xs"
                        value={usuario.rol}
                        disabled={soyYo || cambiarRol.isPending}
                        onChange={(e) =>
                          cambiarRol.mutate({
                            id: usuario.id,
                            rol: e.target.value as "admin" | "user",
                          })
                        }
                      >
                        <option value="user">Cliente</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          usuario.activo
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {usuario.activo ? "Activo" : "Desactivado"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                      {formatearFecha(usuario.creadoEn)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={alternar.isPending}
                        onClick={() => alternar.mutate(usuario.id)}
                        className={`btn btn-sm ${
                          usuario.activo ? "btn-danger" : "btn-outline"
                        }`}
                      >
                        {usuario.activo ? "Desactivar" : "Reactivar"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
