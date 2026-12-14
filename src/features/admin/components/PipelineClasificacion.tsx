"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  LoaderCircle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  BadgeCategoria,
  BadgeFuente,
  BadgePrioridad,
  BadgeRevision,
} from "../../tickets/components/etiquetas";
import type {
  Clasificacion,
  IntercambioIa,
} from "@/types/api.types";

function Paso({
  numero,
  icono: Icono,
  titulo,
  children,
  activo,
}: {
  numero: number;
  icono: typeof FileText;
  titulo: string;
  children?: React.ReactNode;
  activo?: boolean;
}) {
  return (
    <li className="relative flex gap-3.5 pb-5 last:pb-0">
      <div className="flex flex-col items-center">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
            activo
              ? "border-brand-300 bg-brand-50 text-brand-700"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          {activo ? (
            <Icono className="h-4 w-4" aria-hidden />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden />
          )}
        </span>
      </div>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Paso {numero}
        </p>
        <p className="mt-0.5 text-sm font-medium text-slate-800">{titulo}</p>
        {children && <div className="mt-2">{children}</div>}
      </div>
    </li>
  );
}

function BloqueColapsable({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="flex w-full items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
      >
        {titulo}
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${
            abierto ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>
      {abierto && (
        <pre className="scrollbar-fina max-h-64 overflow-auto whitespace-pre-wrap break-words bg-white px-3.5 py-3 text-xs leading-relaxed text-slate-600">
          {children}
        </pre>
      )}
    </div>
  );
}

export function PipelineClasificacion({
  clasificacion,
}: {
  clasificacion: Clasificacion;
}) {
  const intercambio: IntercambioIa | undefined = clasificacion.intercambioIa;
  const textoOriginal = intercambio?.prompt
    ?.split('"""')?.[1]
    ?.trim();

  return (
    <div className="space-y-4">
      <ol className="rounded-xl border border-slate-200 bg-white p-5">
        <Paso numero={1} icono={FileText} titulo="Lectura del mensaje" activo>
          {intercambio?.modo === 'simulacion-local' && !textoOriginal ? (
            <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
              El clasificador corrió en modo local sin credenciales de IA.
            </p>
          ) : textoOriginal ? (
            <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
              “{textoOriginal}”
            </p>
          ) : (
            <p className="rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
              Mensaje vacío o con espacios: se resuelve antes de llamar al
              clasificador, según la regla del reto.
            </p>
          )}
        </Paso>

        <Paso numero={2} icono={intercambio?.modelo ? Sparkles : ScanSearch} titulo="Análisis">
          <div className="flex flex-wrap items-center gap-1.5">
            <BadgeFuente fuente={clasificacion.fuente} />
            {intercambio?.modelo && (
              <span className="text-xs text-slate-400">{intercambio.modelo}</span>
            )}
            {intercambio?.ts && (
              <span className="text-xs text-slate-400">
                {new Date(intercambio.ts).toLocaleTimeString("es-CO")}
              </span>
            )}
          </div>
          {intercambio?.prompt && (
            <div className="mt-2">
              <BloqueColapsable titulo="Instrucciones enviadas al modelo (prompt)">
                {intercambio.prompt}
              </BloqueColapsable>
            </div>
          )}
          {intercambio?.respuestaCruda && (
            <div className="mt-2">
              <BloqueColapsable titulo="Respuesta cruda del modelo">
                {intercambio.respuestaCruda}
              </BloqueColapsable>
            </div>
          )}
        </Paso>

        <Paso numero={3} icono={ShieldCheck} titulo="Validación de la salida">
          {clasificacion.fuente === "error_ia" ? (
            <p className="rounded-lg bg-rose-50 p-3 text-sm leading-relaxed text-rose-700">
              La salida no pasó la validación ({intercambio?.error ?? "respuesta inválida"}).
              El ticket se marcó para revisión humana sin interrumpir el proceso.
            </p>
          ) : (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-700">
              Categoría, prioridad, revisión y motivo verificados contra el
              catálogo cerrado del sistema.
            </p>
          )}
        </Paso>

        <Paso numero={4} icono={CheckCircle2} titulo="Resultado enrutado">
          <div className="flex flex-wrap gap-1.5">
            <BadgeCategoria categoria={clasificacion.categoria} />
            <BadgePrioridad prioridad={clasificacion.prioridad} />
            <BadgeRevision revision={clasificacion.revision} />
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            {clasificacion.motivo}
          </p>
        </Paso>
      </ol>
    </div>
  );
}

export function PipelineEnVivo({ cargando }: { cargando: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 px-6 py-10 text-sm text-slate-500">
      <LoaderCircle className="h-5 w-5 animate-spin text-brand-600" aria-hidden />
      Leyendo el mensaje y consultando el clasificador…
    </div>
  );
}
