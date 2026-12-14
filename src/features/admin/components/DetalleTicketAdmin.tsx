"use client";

import { LoaderCircle, UserCheck } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useDetalleTicket } from "../../tickets/hooks/useDetalleTicket";
import { useActualizarTicket } from "../../tickets/hooks/useActualizarTicket";
import { useCerrarTicket } from "../../tickets/hooks/useCerrarTicket";
import { CajaResponder, HiloRespuestas } from "../../tickets/components/HiloRespuestas";
import { PipelineClasificacion } from "./PipelineClasificacion";
import { BadgeEstado, BadgeRevision } from "../../tickets/components/etiquetas";
import { formatearFecha } from "@/utils/formatters/dateFormatter";
import type { EstadoTicket } from "@/types/api.types";

const OPCIONES_ESTADO: { valor: EstadoTicket; etiqueta: string }[] = [
  { valor: "abierto", etiqueta: "Abierto" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "resuelto", etiqueta: "Resuelto" },
];

export function DetalleTicketAdmin({
  ticketId,
  onCerrar,
}: {
  ticketId: string | null;
  onCerrar: () => void;
}) {
  const { data: ticket, isLoading } = useDetalleTicket(ticketId);
  const actualizar = useActualizarTicket();
  const cerrar = useCerrarTicket();

  const clasificacion = ticket?.clasificaciones?.[0];

  return (
    <Modal
      abierto={Boolean(ticketId)}
      onCerrar={onCerrar}
      titulo={
        ticket?.titulo?.trim() || (ticket ? `Ticket ${ticket.id.slice(0, 8)}` : "Ticket")
      }
      descripcion={
        ticket
          ? `${ticket.autor?.nombre ?? "Cliente anónimo"} · ${ticket.autor?.email ?? "sin correo"} · ${formatearFecha(ticket.creadoEn)}`
          : undefined
      }
      ancho="max-w-3xl"
    >
      {isLoading || !ticket ? (
        <div className="flex items-center justify-center py-16">
          <LoaderCircle className="h-6 w-6 animate-spin text-slate-300" aria-hidden />
        </div>
      ) : (
        <div className="space-y-6">
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <BadgeEstado estado={ticket.estado} />
              <BadgeRevision revision={Boolean(clasificacion?.revision)} />
              {ticket.atendidoManual && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-800">
                  <UserCheck className="h-3 w-3" aria-hidden />
                  Atención manual
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Cambiar estado del ticket"
                className="input-base select-base w-auto py-2 text-sm"
                value={ticket.estado}
                onChange={(e) =>
                  actualizar.mutate({
                    id: ticket.id,
                    cambios: { estado: e.target.value as EstadoTicket },
                  })
                }
              >
                {OPCIONES_ESTADO.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.etiqueta}
                  </option>
                ))}
              </select>

              {ticket.estado !== "resuelto" && (
                <button
                  type="button"
                  onClick={() => cerrar.mutate(ticket.id)}
                  disabled={cerrar.isPending}
                  className="btn btn-outline btn-sm"
                >
                  Resolver
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  actualizar.mutate({
                    id: ticket.id,
                    cambios: { atendidoManual: !ticket.atendidoManual },
                  })
                }
                disabled={actualizar.isPending}
                className="btn btn-outline btn-sm"
              >
                {ticket.atendidoManual ? "Quitar atención manual" : "Marcar atendido"}
              </button>
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Mensaje original
            </h3>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {ticket.texto}
              </p>
            </div>
          </section>

          {clasificacion && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">
                Cómo lo leyó y clasificó el sistema
              </h3>
              <PipelineClasificacion clasificacion={clasificacion} />
            </section>
          )}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Conversación con el cliente
            </h3>
            <HiloRespuestas respuestas={ticket.respuestas ?? []} />
            <div className="mt-4">
              <CajaResponder ticketId={ticket.id} />
              <p className="mt-2 text-xs text-slate-400">
                Al responder, un ticket abierto pasa automáticamente a “en
                proceso”.
              </p>
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}
