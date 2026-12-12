"use client";

import { Inbox, LoaderCircle } from "lucide-react";
import { useMisTickets } from "../hooks/useMisTickets";
import { TicketCard } from "./TicketCard";

export function MisTicketsView() {
  const { data: tickets, isLoading, isError, error } = useMisTickets();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-mono text-xs uppercase tracking-widest text-stone-500">
          Mis tickets
        </h2>
        {tickets && (
          <span className="font-mono text-xs text-stone-400">
            {tickets.length} en total
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-stone-200 bg-white py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-stone-300" aria-hidden />
        </div>
      ) : isError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
          No se pudieron cargar tus tickets. {(error as Error)?.message ?? ""}
        </p>
      ) : !tickets || tickets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <Inbox className="mx-auto h-8 w-8 text-stone-300" aria-hidden />
          <p className="mt-3 text-sm text-stone-500">
            Aún no tienes tickets. Crea el primero con el formulario de arriba.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}
    </section>
  );
}
