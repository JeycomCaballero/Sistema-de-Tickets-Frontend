"use client";

import { useState } from "react";
import { Download, LoaderCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { useTicketsAdmin } from "../hooks/useTicketsAdmin";
import { DetalleTicketAdmin } from "./DetalleTicketAdmin";
import {
  BadgeCategoria,
  BadgeEstado,
  BadgeOrigen,
  BadgePrioridad,
  BadgeRevision,
} from "../../tickets/components/etiquetas";
import { EmptyState } from "@/components/ui/empty-state";
import { haceCuanto } from "@/utils/formatters/dateFormatter";
import { ticketService } from "@/api/services/ticketService";
import { traducirError, logTecnico } from "@/utils/helpers/error-messages";
import type { EstadoTicket, OrigenTicket } from "@/types/api.types";

const ESTADOS: { valor: string; etiqueta: string }[] = [
  { valor: "", etiqueta: "Todos los estados" },
  { valor: "abierto", etiqueta: "Abiertos" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "resuelto", etiqueta: "Resueltos" },
];

const PRIORIDADES = [
  { valor: "", etiqueta: "Toda prioridad" },
  { valor: "alta", etiqueta: "Alta" },
  { valor: "normal", etiqueta: "Normal" },
];

const CATEGORIAS = [
  { valor: "", etiqueta: "Todas las áreas" },
  { valor: "acceso", etiqueta: "Acceso" },
  { valor: "facturacion", etiqueta: "Facturación" },
  { valor: "falla_tecnica", etiqueta: "Fallas técnicas" },
  { valor: "otro", etiqueta: "Otras" },
];

const ORIGENES: { valor: string; etiqueta: string }[] = [
  { valor: "", etiqueta: "Todo el origen" },
  { valor: "usuario", etiqueta: "De usuario" },
  { valor: "lote", etiqueta: "De lote" },
];

export function AdminTicketsView() {
  const { data: tickets, isLoading, filtros, setFiltros } = useTicketsAdmin();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [descargando, setDescargando] = useState(false);

  function alBuscar(e: React.FormEvent) {
    e.preventDefault();
    setFiltros((f) => ({ ...f, q: busqueda.trim() || undefined }));
  }

  async function alDescargarReporte() {
    setDescargando(true);
    try {
      const blob = await ticketService.reporteCsv(filtros);
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = `reporte-tickets-${new Date().toISOString().slice(0, 10)}.csv`;
      enlace.click();
      URL.revokeObjectURL(url);
      toast.success("Reporte CSV descargado");
    } catch (error) {
      logTecnico("Fallo la descarga del reporte CSV", error);
      toast.error(traducirError(error));
    } finally {
      setDescargando(false);
    }
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <form onSubmit={alBuscar} className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por texto, ID externo, cliente o correo…"
            aria-label="Buscar tickets"
            className="input-base select-base pl-9"
          />
        </form>

        <select
          aria-label="Filtrar por estado"
          className="input-base select-base w-auto"
          value={filtros.estado ?? ""}
          onChange={(e) =>
            setFiltros((f) => ({
              ...f,
              estado: (e.target.value || undefined) as EstadoTicket | undefined,
            }))
          }
        >
          {ESTADOS.map((estado) => (
            <option key={estado.valor} value={estado.valor}>
              {estado.etiqueta}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por prioridad"
          className="input-base select-base w-auto"
          value={filtros.prioridad ?? ""}
          onChange={(e) =>
            setFiltros((f) => ({
              ...f,
              prioridad: (e.target.value || undefined) as
                | "alta"
                | "normal"
                | undefined,
            }))
          }
        >
          {PRIORIDADES.map((p) => (
            <option key={p.valor} value={p.valor}>
              {p.etiqueta}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por área"
          className="input-base select-base w-auto"
          value={filtros.categoria ?? ""}
          onChange={(e) =>
            setFiltros((f) => ({
              ...f,
              categoria: (e.target.value || undefined) as
                | "acceso"
                | "facturacion"
                | "falla_tecnica"
                | "otro"
                | undefined,
            }))
          }
        >
          {CATEGORIAS.map((c) => (
            <option key={c.valor} value={c.valor}>
              {c.etiqueta}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por origen"
          className="input-base select-base w-auto"
          value={filtros.origen ?? ""}
          onChange={(e) =>
            setFiltros((f) => ({
              ...f,
              origen: (e.target.value || undefined) as OrigenTicket | undefined,
            }))
          }
        >
          {ORIGENES.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.etiqueta}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 accent-teal-700"
            checked={filtros.revision ?? false}
            onChange={(e) =>
              setFiltros((f) => ({
                ...f,
                revision: e.target.checked ? true : undefined,
              }))
            }
          />
          Solo revisión
        </label>

        <button
          type="button"
          onClick={alDescargarReporte}
          disabled={descargando}
          className="btn btn-outline btn-sm"
        >
          {descargando ? (
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden />
          )}
          Reporte CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      ) : !tickets || tickets.length === 0 ? (
        <EmptyState
          icono={Search}
          titulo="No hay tickets con esos filtros"
          descripcion="Ajusta la búsqueda o limpia los filtros para ver el historial completo (tickets de usuario y de lote)."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <caption className="sr-only">Historial de tickets de soporte</caption>
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Solicitud</th>
                <th scope="col" className="px-4 py-3 font-medium">Cliente</th>
                <th scope="col" className="px-4 py-3 font-medium">Clasificación</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                <th scope="col" className="px-4 py-3 font-medium">Recibido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tickets.map((ticket) => {
                const clasificacion = ticket.clasificaciones?.[0];
                return (
                  <tr
                    key={ticket.id}
                    onClick={() => setAbierto(ticket.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="max-w-xs px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-slate-900">
                          {ticket.titulo?.trim() || `Ticket ${ticket.id.slice(0, 8)}`}
                        </p>
                        <BadgeOrigen origen={ticket.origen} />
                      </div>
                      {ticket.idExterno && (
                        <p className="mt-0.5 font-mono text-xs text-slate-400">
                          ID archivo: {ticket.idExterno}
                        </p>
                      )}
                      <p className="mt-0.5 line-clamp-1 text-slate-500">
                        {ticket.texto}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-700">
                        {ticket.cliente?.nombre ?? "Carga masiva"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {ticket.cliente?.email ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {clasificacion ? (
                          <>
                            <BadgeCategoria categoria={clasificacion.categoria} />
                            <BadgePrioridad prioridad={clasificacion.prioridad} />
                            <BadgeRevision revision={clasificacion.revision} />
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <BadgeEstado estado={ticket.estado} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                      {haceCuanto(ticket.creadoEn)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <DetalleTicketAdmin ticketId={abierto} onCerrar={() => setAbierto(null)} />
    </section>
  );
}
