"use client";

import { LoaderCircle } from "lucide-react";
import { useTicketsAdmin } from "../hooks/useTicketsAdmin";
import { useActualizarTicket } from "../../tickets/hooks/useActualizarTicket";
import { TicketCard } from "../../tickets/components/TicketCard";
import type { EstadoTicket } from "@/types/api.types";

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

const SELECT =
  "rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-xs uppercase tracking-widest text-stone-600 outline-none transition-colors focus:border-brand-default";

export function AdminTicketsView() {
  const { data: tickets, isLoading, filtros, setFiltros } = useTicketsAdmin();
  const actualizar = useActualizarTicket();

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filtrar por estado"
          className={SELECT}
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
          className={SELECT}
          value={filtros.prioridad ?? ""}
          onChange={(e) =>
            setFiltros((f) => ({
              ...f,
              prioridad: (e.target.value || undefined) as "alta" | "normal" | undefined,
            }))
          }
        >
          {PRIORIDADES.map((p) => (
            <option key={p.valor} value={p.valor}>
              {p.etiqueta}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer select-none items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-xs uppercase tracking-widest text-stone-600">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--color-brand-default)]"
            checked={filtros.revision ?? false}
            onChange={(e) =>
              setFiltros((f) => ({
                ...f,
                revision: e.target.checked ? true : undefined,
              }))
            }
          />
          Solo revisión humana
        </label>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-stone-200 bg-white py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-stone-300" aria-hidden />
        </div>
      ) : !tickets || tickets.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white py-16 text-center text-sm text-stone-500">
          No hay tickets con esos filtros.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onCambiarEstado={(id, estado) =>
                actualizar.mutate({ id, cambios: { estado } })
              }
              onMarcarAtendido={(id, atendidoManual) =>
                actualizar.mutate({ id, cambios: { atendidoManual } })
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
