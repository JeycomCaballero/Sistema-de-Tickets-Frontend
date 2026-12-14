"use client";

import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useDetalleTicket } from "../hooks/useDetalleTicket";
import { useCerrarTicket } from "../hooks/useCerrarTicket";
import { CajaResponder, HiloRespuestas } from "./HiloRespuestas";
import {
  BadgeCategoria,
  BadgeEstado,
  BadgeFuente,
  BadgePrioridad,
  BadgeRevision,
} from "./etiquetas";
import { formatearFecha } from "@/utils/formatters/dateFormatter";

export function TicketDetalleModal({
  ticketId,
  onCerrar,
}: {
  ticketId: string | null;
  onCerrar: () => void;
}) {
  const { data: ticket, isLoading } = useDetalleTicket(ticketId);
  const cerrar = useCerrarTicket();

  const clasificacion = ticket?.clasificaciones?.[0];

  return (
    <Modal
      abierto={Boolean(ticketId)}
      onCerrar={onCerrar}
      titulo={
        ticket?.titulo?.trim() || (ticket ? `Ticket ${ticket.id.slice(0, 8)}` : "Ticket")
      }
      descripcion={ticket ? `Creado el ${formatearFecha(ticket.creadoEn)}` : undefined}
    >
      {isLoading || !ticket ? (
        <div className="flex items-center justify-center py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      ) : (
        <div className="space-y-6">
          <section>
            <div className="flex flex-wrap items-center gap-1.5">
              <BadgeEstado estado={ticket.estado} />
              {clasificacion && (
                <>
                  <BadgeCategoria categoria={clasificacion.categoria} />
                  <BadgePrioridad prioridad={clasificacion.prioridad} />
                  <BadgeRevision revision={clasificacion.revision} />
                  <BadgeFuente fuente={clasificacion.fuente} />
                </>
              )}
            </div>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {ticket.texto}
              </p>
            </div>
            {clasificacion && (
              <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                <p className="text-xs font-medium text-brand-800">
                  Cómo se clasificó tu solicitud
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {clasificacion.motivo}
                </p>
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Conversación
            </h3>
            <HiloRespuestas respuestas={ticket.respuestas ?? []} />
            {ticket.estado !== "resuelto" ? (
              <div className="mt-4">
                <CajaResponder ticketId={ticket.id} />
                <button
                  type="button"
                  onClick={() => cerrar.mutate(ticket.id)}
                  disabled={cerrar.isPending}
                  className="btn btn-outline btn-sm mt-3 text-slate-500"
                >
                  {cerrar.isPending && (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  )}
                  Mi problema está resuelto, cerrar ticket
                </button>
              </div>
            ) : (
              <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Este ticket está resuelto. Si respondes, se reabre
                automáticamente.
              </p>
            )}
            {ticket.estado === "resuelto" && (
              <div className="mt-3">
                <CajaResponder ticketId={ticket.id} />
              </div>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
