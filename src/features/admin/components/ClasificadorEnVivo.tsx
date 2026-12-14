"use client";

import { useState } from "react";
import { LoaderCircle, Play, Sparkles } from "lucide-react";
import { useAnalizar } from "../hooks/useAnalizar";
import { PipelineClasificacion } from "./PipelineClasificacion";
import type { ResultadoAnalisis } from "@/types/api.types";

export function ClasificadorEnVivo() {
  const analizar = useAnalizar();
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<ResultadoAnalisis | null>(null);

  function alProbar(e: React.FormEvent) {
    e.preventDefault();
    const limpio = texto.trim();
    if (!limpio) return;
    setResultado(null);
    analizar.mutate(limpio, {
      onSuccess: setResultado,
    });
  }

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900">
          Probar el clasificador en vivo
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Pega cualquier mensaje y observa cómo lo lee, analiza y valida el
          sistema, paso a paso.
        </p>

        <form onSubmit={alProbar} className="mt-5 space-y-4">
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={6}
            placeholder="Ej: No puedo facturar desde esta mañana y tengo clientes esperando…"
            aria-label="Mensaje a clasificar"
            className="input-base resize-y"
          />
          <button
            type="submit"
            disabled={analizar.isPending || !texto.trim()}
            className="btn btn-primary"
          >
            {analizar.isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Play className="h-4 w-4" aria-hidden />
            )}
            Clasificar mensaje
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Sparkles className="h-4 w-4 text-brand-600" aria-hidden />
          Trazabilidad de la clasificación
        </h2>

        <div className="mt-5">
          {analizar.isPending && (
            <div className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 px-6 py-12 text-sm text-slate-500">
              <LoaderCircle className="h-5 w-5 animate-spin text-brand-600" aria-hidden />
              Leyendo el mensaje y consultando el clasificador…
            </div>
          )}

          {!analizar.isPending && !resultado && (
            <p className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-400">
              El resultado aparecerá aquí: lectura, análisis, validación y
              enrutado sugerido.
            </p>
          )}

          {resultado && (
            <div className="animar-fila">
              <PipelineClasificacion
                clasificacion={{
                  id: "en-vivo",
                  ticketId: "en-vivo",
                  categoria: resultado.categoria,
                  prioridad: resultado.prioridad,
                  revision: resultado.revision,
                  motivo: resultado.motivo,
                  fuente: resultado.fuente,
                  creadoEn: new Date().toISOString(),
                  intercambioIa: resultado.intercambioIa,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
