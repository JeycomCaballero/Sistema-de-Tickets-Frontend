"use client";

import {
  AlarmClock,
  Eye,
  ShieldAlert,
  Tag,
  UserCheck,
} from "lucide-react";
import type { Clasificacion, Ticket } from "@/types/api.types";
import { formatearFecha } from "@/utils/formatters/dateFormatter";

const ETIQUETA_CATEGORIA: Record<Clasificacion["categoria"], string> = {
  acceso: "Acceso",
  facturacion: "Facturación",
  falla_tecnica: "Falla técnica",
  otro: "Otro",
};

const COLOR_CATEGORIA: Record<Clasificacion["categoria"], string> = {
  acceso: "bg-sky-100 text-sky-800",
  facturacion: "bg-amber-100 text-amber-800",
  falla_tecnica: "bg-red-100 text-red-800",
  otro: "bg-stone-100 text-stone-700",
};

const ETIQUETA_ESTADO: Record<Ticket["estado"], string> = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
};

const COLOR_ESTADO: Record<Ticket["estado"], string> = {
  abierto: "bg-stone-100 text-stone-700",
  en_proceso: "bg-blue-100 text-blue-800",
  resuelto: "bg-emerald-100 text-emerald-800",
};

interface Props {
  ticket: Ticket;
  onCambiarEstado?: (id: string, estado: Ticket["estado"]) => void;
  onMarcarAtendido?: (id: string, atendido: boolean) => void;
}

export function TicketCard({ ticket, onCambiarEstado, onMarcarAtendido }: Props) {
  const clasificacion = ticket.clasificaciones?.[0];

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-stone-900">
            {ticket.titulo?.trim() || `Ticket ${ticket.id.slice(0, 8)}`}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-stone-400">
            {formatearFecha(ticket.creadoEn)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOR_ESTADO[ticket.estado]}`}
          >
            {ETIQUETA_ESTADO[ticket.estado]}
          </span>
          {ticket.atendidoManual && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-default/10 px-2.5 py-0.5 text-xs font-medium text-brand-default">
              <UserCheck className="h-3 w-3" aria-hidden />
              Atención manual
            </span>
          )}
        </div>
      </header>

      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
        {ticket.texto}
      </p>

      {clasificacion ? (
        <div className="mt-4 rounded-lg bg-stone-50 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${COLOR_CATEGORIA[clasificacion.categoria]}`}
            >
              <Tag className="h-3 w-3" aria-hidden />
              {ETIQUETA_CATEGORIA[clasificacion.categoria]}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                clasificacion.prioridad === "alta"
                  ? "bg-orange-100 text-orange-800"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              <AlarmClock className="h-3 w-3" aria-hidden />
              {clasificacion.prioridad === "alta" ? "Prioridad alta" : "Normal"}
            </span>
            {clasificacion.revision && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                <ShieldAlert className="h-3 w-3" aria-hidden />
                Revisión humana
              </span>
            )}
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-stone-500">
            <Eye className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
            {clasificacion.motivo}
          </p>
        </div>
      ) : (
        <p className="mt-4 rounded-lg bg-stone-50 p-3 text-xs text-stone-400">
          Sin clasificación registrada.
        </p>
      )}

      {onCambiarEstado && (
        <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
          {(["abierto", "en_proceso", "resuelto"] as const)
            .filter((estado) => estado !== ticket.estado)
            .map((estado) => (
              <button
                key={estado}
                type="button"
                onClick={() => onCambiarEstado(ticket.id, estado)}
                className="rounded-lg border border-stone-200 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-stone-600 transition-colors hover:border-brand-default hover:text-brand-default"
              >
                {ETIQUETA_ESTADO[estado]}
              </button>
            ))}
          {onMarcarAtendido && !ticket.atendidoManual && (
            <button
              type="button"
              onClick={() => onMarcarAtendido(ticket.id, true)}
              className="rounded-lg border border-brand-default px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-brand-default transition-colors hover:bg-brand-default hover:text-white"
            >
              Marcar atendido
            </button>
          )}
        </footer>
      )}
    </article>
  );
}
