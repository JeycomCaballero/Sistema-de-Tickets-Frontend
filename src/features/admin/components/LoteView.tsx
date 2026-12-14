"use client";

import { useEffect, useRef, useState } from "react";
import {
  Copy,
  CopyX,
  Download,
  FileJson,
  FileSpreadsheet,
  LoaderCircle,
  Play,
  RotateCw,
  Shuffle,
  Timer,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCorrerLote } from "../hooks/useCorrerLote";
import { useProcesarArchivo } from "../hooks/useProcesarArchivo";
import { useUltimoLote } from "../hooks/useUltimoLote";
import {
  BadgeCategoria,
  BadgeFuente,
  BadgeInvalidado,
  BadgePrioridad,
  BadgeReasignado,
  BadgeRevision,
} from "../../tickets/components/etiquetas";
import { formatearFecha } from "@/utils/formatters/dateFormatter";
import type {
  Categoria,
  EjecucionLote,
  Prioridad,
  ResultadoLote,
} from "@/types/api.types";

const FORMATOS_ADMITIDOS = [".json", ".xlsx"];
const LIMITE_MB = 2;

function FilaResultado({ resultado }: { resultado: ResultadoLote }) {
  if (resultado.invalidado) {
    return (
      <tr className="animar-fila align-top bg-rose-50/50">
        <td className="px-4 py-3">
          <span className="font-mono text-xs font-semibold text-slate-400 line-through">
            {resultado.id}
          </span>
        </td>
        <td className="px-4 py-3" colSpan={4}>
          <BadgeInvalidado />
        </td>
        <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-300">—</td>
        <td className="px-4 py-3 text-xs leading-relaxed text-rose-700">
          {resultado.motivoInvalidacion ?? resultado.motivo}
        </td>
      </tr>
    );
  }

  return (
    <tr className="animar-fila align-top">
      <td className="px-4 py-3">
        <p className="font-mono text-xs font-semibold text-slate-900">
          {resultado.id}
        </p>
        {resultado.idReasignado && resultado.idOriginal && (
          <div className="mt-1.5">
            <BadgeReasignado
              original={resultado.idOriginal}
              reasignado={resultado.idReasignado}
            />
          </div>
        )}
      </td>
      <td className="px-4 py-3">
        <BadgeCategoria categoria={resultado.categoria as Categoria} />
      </td>
      <td className="px-4 py-3">
        <BadgePrioridad prioridad={resultado.prioridad as Prioridad} />
      </td>
      <td className="px-4 py-3">
        {resultado.revision ? (
          <BadgeRevision revision />
        ) : (
          <span className="text-xs text-slate-400">No</span>
        )}
      </td>
      <td className="px-4 py-3">
        <BadgeFuente fuente={resultado.fuente} />
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
        {resultado.ms} ms
      </td>
      <td className="px-4 py-3 text-xs leading-relaxed text-slate-500">
        {resultado.motivo}
      </td>
    </tr>
  );
}

export function LoteView() {
  const correr = useCorrerLote();
  const procesarArchivo = useProcesarArchivo();
  const { data: ultimo, isLoading: cargandoUltimo } = useUltimoLote();
  const [ejecucion, setEjecucion] = useState<EjecucionLote | null>(null);
  const [revelados, setRevelados] = useState<number | null>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const temporizador = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputArchivo = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (ultimo && !ejecucion) {
      setEjecucion(ultimo);
      setRevelados(ultimo.resultados.length);
    }
  }, [ultimo, ejecucion]);

  useEffect(() => {
    return () => {
      if (temporizador.current) clearInterval(temporizador.current);
    };
  }, []);

  function revelarPocoAPoco(total: number) {
    setRevelados(0);
    if (temporizador.current) clearInterval(temporizador.current);
    temporizador.current = setInterval(() => {
      setRevelados((actual) => {
        if (actual === null) return null;
        if (actual >= total) {
          if (temporizador.current) clearInterval(temporizador.current);
          return total;
        }
        return actual + 1;
      });
    }, 380);
  }

  async function alCorrer() {
    try {
      const salida = await correr.mutateAsync();
      setEjecucion(salida);
      revelarPocoAPoco(salida.resultados.length);
    } catch {
      return;
    }
  }

  async function alProcesarArchivo() {
    if (!archivo) return;
    try {
      const salida = await procesarArchivo.mutateAsync(archivo);
      setEjecucion(salida);
      revelarPocoAPoco(salida.resultados.length);
    } catch {
      return;
    }
  }

  function aceptarArchivo(nuevo: File | null) {
    if (!nuevo) return;
    const nombre = nuevo.name.toLowerCase();
    const formatoOk = FORMATOS_ADMITIDOS.some((ext) => nombre.endsWith(ext));
    if (!formatoOk) {
      toast.error("Solo se admite un archivo .json o .xlsx.");
      return;
    }
    if (nuevo.size > LIMITE_MB * 1024 * 1024) {
      toast.error(`El archivo supera ${LIMITE_MB} MB.`);
      return;
    }
    setArchivo(nuevo);
  }

  function alSoltar(e: React.DragEvent) {
    e.preventDefault();
    setArrastrando(false);
    aceptarArchivo(e.dataTransfer.files?.[0] ?? null);
  }

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    aceptarArchivo(e.target.files?.[0] ?? null);
  }

  function quitarArchivo() {
    setArchivo(null);
    if (inputArchivo.current) inputArchivo.current.value = "";
  }

  function salidaDelReto() {
    if (!ejecucion) return [];
    return ejecucion.resultados
      .filter((r) => !r.invalidado)
      .map(({ id, categoria, prioridad, revision, motivo }) => ({
        id,
        categoria,
        prioridad,
        revision,
        motivo,
      }));
  }

  function alCopiarJson() {
    navigator.clipboard.writeText(JSON.stringify(salidaDelReto(), null, 2));
    toast.success("JSON del lote copiado al portapapeles");
  }

  function alDescargarJson() {
    const blob = new Blob([JSON.stringify(salidaDelReto(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "resultado-lote.json";
    enlace.click();
    URL.revokeObjectURL(url);
    toast.success("Resultado descargado como resultado-lote.json");
  }

  const enVivo =
    revelados !== null &&
    ejecucion !== null &&
    revelados < ejecucion.resultados.length;
  const resultadosVisibles = ejecucion
    ? ejecucion.resultados.slice(0, revelados ?? ejecucion.resultados.length)
    : [];
  const procesando = correr.isPending || procesarArchivo.isPending;

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileJson className="h-4 w-4 text-slate-400" aria-hidden />
              Clasificación por lotes
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
              Lee{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
                tickets.json
              </code>{" "}
              del servidor, clasifica cada mensaje conservando el orden y guarda
              cada ticket en el historial. Los IDs duplicados dentro del archivo
              se invalidan (se procesa solo el válido) y los que ya existen en la
              base de datos se reasignan automáticamente.
            </p>
          </div>
          <button
            type="button"
            onClick={alCorrer}
            disabled={procesando}
            className="btn btn-primary"
          >
            {correr.isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Play className="h-4 w-4" aria-hidden />
            )}
            {ejecucion ? "Volver a ejecutar" : "Ejecutar lote"}
          </button>
        </div>

        {ejecucion && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Procesados</p>
              <p className="mt-0.5 text-xl font-semibold text-slate-900">
                {ejecucion.total}
              </p>
            </div>
            <div className="rounded-lg bg-amber-50 px-4 py-3">
              <p className="text-xs text-amber-700">Prioridad alta</p>
              <p className="mt-0.5 text-xl font-semibold text-amber-800">
                {ejecucion.totalAlta}
              </p>
            </div>
            <div className="rounded-lg bg-rose-50 px-4 py-3">
              <p className="text-xs text-rose-700">En revisión</p>
              <p className="mt-0.5 text-xl font-semibold text-rose-700">
                {ejecucion.totalRevision}
              </p>
            </div>
            <div className="rounded-lg bg-rose-50 px-4 py-3">
              <p className="flex items-center gap-1 text-xs text-rose-700">
                <CopyX className="h-3 w-3" aria-hidden />
                Invalidados
              </p>
              <p className="mt-0.5 text-xl font-semibold text-rose-700">
                {ejecucion.totalInvalidados}
              </p>
            </div>
            <div className="rounded-lg bg-sky-50 px-4 py-3">
              <p className="flex items-center gap-1 text-xs text-sky-700">
                <Shuffle className="h-3 w-3" aria-hidden />
                ID reasignados
              </p>
              <p className="mt-0.5 text-xl font-semibold text-sky-700">
                {ejecucion.totalReasignados}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <Timer className="h-3 w-3" aria-hidden />
                Duración
              </p>
              <p className="mt-0.5 text-xl font-semibold text-slate-900">
                {(ejecucion.duracionMs / 1000).toFixed(1)} s
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <UploadCloud className="h-4 w-4 text-slate-400" aria-hidden />
          Carga masiva desde archivo
        </h2>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
          Sube tu propia lista en{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
            .json
          </code>{" "}
          o{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
            .xlsx
          </code>{" "}
          con las columnas <span className="font-medium">id</span> y{" "}
          <span className="font-medium">texto</span>. Se aplican las dos
          validaciones de IDs y cada ticket válido se guarda en el historial.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setArrastrando(true);
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={alSoltar}
            className={`flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-6 text-center transition-colors ${
              arrastrando
                ? "border-brand-400 bg-brand-50"
                : "border-slate-300 bg-slate-50 hover:border-brand-300 hover:bg-brand-50/50"
            }`}
            onClick={() => inputArchivo.current?.click()}
          >
            {archivo ? (
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                  {archivo.name.toLowerCase().endsWith(".xlsx") ? (
                    <FileSpreadsheet className="h-5 w-5" aria-hidden />
                  ) : (
                    <FileJson className="h-5 w-5" aria-hidden />
                  )}
                </span>
                <div className="min-w-0 text-left">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {archivo.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {(archivo.size / 1024).toFixed(1)} KB listos para procesar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    quitarArchivo();
                  }}
                  className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
                  aria-label="Quitar archivo"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ) : (
              <>
                <UploadCloud className="h-6 w-6 text-slate-400" aria-hidden />
                <p className="mt-2 text-sm text-slate-600">
                  Arrastra el archivo aquí o haz clic para elegirlo
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Formatos: .json o .xlsx, hasta {LIMITE_MB} MB
                </p>
              </>
            )}
            <input
              ref={inputArchivo}
              type="file"
              accept=".json,.xlsx"
              onChange={alElegir}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={alProcesarArchivo}
            disabled={!archivo || procesando}
            className="btn btn-primary w-full lg:w-auto"
          >
            {procesarArchivo.isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Play className="h-4 w-4" aria-hidden />
            )}
            Procesar archivo
          </button>
        </div>
      </div>

      {procesando && !ejecucion && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 px-6 py-12 text-sm text-slate-500">
          <LoaderCircle className="h-5 w-5 animate-spin text-brand-600" aria-hidden />
          Leyendo el archivo y clasificando cada ticket…
        </div>
      )}

      {cargandoUltimo && !ejecucion && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      )}

      {ejecucion && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
            <p className="text-sm text-slate-500">
              Última ejecución: {formatearFecha(ejecucion.creadoEn)}
              {ejecucion.nombreArchivo ? (
                <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                  {ejecucion.nombreArchivo}
                </span>
              ) : null}
              {enVivo && (
                <span className="ml-2 inline-flex items-center gap-1.5 text-brand-700">
                  <RotateCw className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  leyendo y clasificando en vivo…
                </span>
              )}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={alCopiarJson}
                className="btn btn-outline btn-sm"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden />
                Copiar JSON del reto
              </button>
              <button
                type="button"
                onClick={alDescargarJson}
                className="btn btn-outline btn-sm"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Descargar JSON
              </button>
            </div>
          </div>

          <div className="scrollbar-fina max-h-[28rem] overflow-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">
                Resultado del lote, un renglón por ticket
              </caption>
              <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">ID</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Área</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Prioridad</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Revisión</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Fuente</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Tiempo</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resultadosVisibles.map((resultado, i) => (
                  <FilaResultado key={`${resultado.id}-${i}`} resultado={resultado} />
                ))}
                {enVivo && (
                  <tr>
                    <td colSpan={7} className="px-4 py-3">
                      <span className="flex items-center gap-2 text-sm text-slate-400">
                        <LoaderCircle
                          className="h-4 w-4 animate-spin text-brand-600"
                          aria-hidden
                        />
                        Leyendo el siguiente ticket…
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
