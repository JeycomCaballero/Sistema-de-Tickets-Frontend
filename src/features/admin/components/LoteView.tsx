"use client";

import { useState } from "react";
import { FileJson, LoaderCircle, Play } from "lucide-react";
import { useCorrerLote } from "../hooks/useCorrerLote";
import { formatearFecha } from "@/utils/formatters/dateFormatter";
import type { ResultadoLote } from "@/types/api.types";

const COLOR_CATEGORIA: Record<ResultadoLote["categoria"], string> = {
  acceso: "bg-sky-100 text-sky-800",
  facturacion: "bg-amber-100 text-amber-800",
  falla_tecnica: "bg-red-100 text-red-800",
  otro: "bg-stone-100 text-stone-700",
};

export function LoteView() {
  const correr = useCorrerLote();
  const [resultados, setResultados] = useState<ResultadoLote[] | null>(null);
  const [cuando, setCuando] = useState<string | null>(null);

  async function alCorrer() {
    try {
      const salida = await correr.mutateAsync();
      setResultados(salida);
      setCuando(new Date().toISOString());
    } catch {
    }
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-stone-500">
            <FileJson className="h-4 w-4" aria-hidden />
            Lote del reto (tickets.json)
          </h2>
          <p className="mt-1 max-w-xl text-sm text-stone-500">
            Lee <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs">tickets.json</code>{" "}
            de la raíz del Back, clasifica cada ticket y devuelve la lista JSON
            conservando el orden. Los vacíos se resuelven antes del clasificador
            y un fallo puntual jamás aborta el lote.
          </p>
        </div>
        <button
          type="button"
          onClick={alCorrer}
          disabled={correr.isPending}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-default px-6 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {correr.isPending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Play className="h-4 w-4" aria-hidden />
          )}
          Procesar lote
        </button>
      </div>

      {resultados && (
        <>
          <p className="mt-4 font-mono text-xs text-stone-400">
            {resultados.length} resultados · {formatearFecha(cuando)}
          </p>
          <div className="mt-3 max-h-96 overflow-y-auto rounded-lg border border-stone-200">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-stone-50 font-mono text-xs uppercase tracking-widest text-stone-500">
                <tr>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">Categoría</th>
                  <th className="px-4 py-2.5">Prioridad</th>
                  <th className="px-4 py-2.5">Revisión</th>
                  <th className="px-4 py-2.5">Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {resultados.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-stone-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-stone-900">
                      {r.id}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOR_CATEGORIA[r.categoria]}`}
                      >
                        {r.categoria}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium ${
                          r.prioridad === "alta" ? "text-orange-600" : "text-stone-500"
                        }`}
                      >
                        {r.prioridad}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium ${
                          r.revision ? "text-red-600" : "text-stone-400"
                        }`}
                      >
                        {r.revision ? "Sí" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-stone-500">
                      {r.motivo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
