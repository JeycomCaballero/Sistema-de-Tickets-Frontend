"use client";

import { useMemo, useState } from "react";
import { Clock, Inbox, LoaderCircle, MessageSquareMore, SearchX } from "lucide-react";
import { useMisTickets } from "../hooks/useMisTickets";
import { TicketDetalleModal } from "./TicketDetalleModal";
import { BadgeCategoria, BadgeEstado, BadgePrioridad, BadgeRevision } from "./etiquetas";
import { EmptyState } from "@/components/ui/empty-state";
import { haceCuanto } from "@/utils/formatters/dateFormatter";
import type { EstadoTicket } from "@/types/api.types";

const FILTROS: { valor: EstadoTicket | "todos"; etiqueta: string }[] = [
  { valor: "todos", etiqueta: "Todos" },
  { valor: "abierto", etiqueta: "Abiertos" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "resuelto", etiqueta: "Resueltos" },
];

export function MisTicketsView() {
  const { data: tickets, isLoading, isError } = useMisTickets();
  const [filtro, setFiltro] = useState<EstadoTicket | "todos">("todos");
  const [abierto, setAbierto] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    if (!tickets) return [];
    return filtro === "todos"
      ? tickets
      : tickets.filter((t) => t.estado === filtro);
  }, [tickets, filtro]);

  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-900">Mis solicitudes</h2>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {FILTROS.map((f) => (
            <button
              key={f.valor}
              type="button"
              onClick={() => setFiltro(f.valor)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filtro === f.valor
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {f.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      ) : isError ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          No se pudieron cargar tus solicitudes. Intenta de nuevo en unos momentos.
        </p>
      ) : filtrados.length === 0 ? (
        <EmptyState
          icono={tickets && tickets.length > 0 ? SearchX : Inbox}
          titulo={
            tickets && tickets.length > 0
              ? "Nada por aquí con ese filtro"
              : "Aún no tienes solicitudes"
          }
          descripcion={
            tickets && tickets.length > 0
              ? "Cambia el filtro para ver el resto de tus tickets."
              : "Crea la primera con el formulario de arriba y el equipo la recibirá clasificada."
          }
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {filtrados.map((ticket) => {
            const clasificacion = ticket.clasificaciones?.[0];
            return (
              <li key={ticket.id}>
                <button
                  type="button"
                  onClick={() => setAbierto(ticket.id)}
                  className="flex w-full flex-col gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:gap-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {ticket.titulo?.trim() || `Ticket ${ticket.id.slice(0, 8)}`}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">
                      {ticket.texto}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                    {clasificacion && (
                      <BadgeCategoria categoria={clasificacion.categoria} />
                    )}
                    <BadgeEstado estado={ticket.estado} />
                    {clasificacion?.prioridad === "alta" && (
                      <BadgePrioridad prioridad="alta" />
                    )}
                    {clasificacion?.revision && (
                      <BadgeRevision revision />
                    )}
                    {Boolean(ticket.totalRespuestas) && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        <MessageSquareMore className="h-3 w-3" aria-hidden />
                        {ticket.totalRespuestas}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" aria-hidden />
                      {haceCuanto(ticket.creadoEn)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <TicketDetalleModal
        ticketId={abierto}
        onCerrar={() => setAbierto(null)}
      />
    </section>
  );
}
