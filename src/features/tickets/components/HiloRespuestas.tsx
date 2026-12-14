"use client";

import { useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { useResponderTicket } from "../hooks/useResponderTicket";
import { haceCuanto } from "@/utils/formatters/dateFormatter";
import type { RespuestaTicket } from "@/types/api.types";
import { useAuthStore } from "@/store/authStore";

export function HiloRespuestas({ respuestas }: { respuestas: RespuestaTicket[] }) {
  const user = useAuthStore((s) => s.user);

  if (respuestas.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-400">
        Todavía no hay respuestas en este ticket.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {respuestas.map((respuesta) => {
        const esMia = respuesta.autorId === user?.id;
        return (
          <li
            key={respuesta.id}
            className={`flex ${esMia ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                esMia
                  ? "rounded-br-md bg-brand-700 text-white"
                  : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              <p
                className={`text-xs font-medium ${
                  esMia ? "text-brand-100" : "text-slate-500"
                }`}
              >
                {respuesta.esStaff ? "Equipo de soporte" : respuesta.autorNombre}
                <span
                  className={`ml-2 font-normal ${
                    esMia ? "text-brand-200/80" : "text-slate-400"
                  }`}
                >
                  {haceCuanto(respuesta.creadoEn)}
                </span>
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                {respuesta.mensaje}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function CajaResponder({ ticketId }: { ticketId: string }) {
  const responder = useResponderTicket();
  const [mensaje, setMensaje] = useState("");

  function alEnviar(e: React.FormEvent) {
    e.preventDefault();
    const limpio = mensaje.trim();
    if (!limpio) return;
    responder.mutate(
      { id: ticketId, mensaje: limpio },
      { onSuccess: () => setMensaje("") },
    );
  }

  return (
    <form onSubmit={alEnviar} className="flex items-end gap-2">
      <textarea
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        rows={2}
        placeholder="Escribe una respuesta…"
        aria-label="Escribir respuesta"
        className="input-base resize-none"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            alEnviar(e);
          }
        }}
      />
      <button
        type="submit"
        disabled={responder.isPending || !mensaje.trim()}
        className="btn btn-primary h-10 w-11 shrink-0 px-0!"
        aria-label="Enviar respuesta"
      >
        {responder.isPending ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Send className="h-4 w-4" aria-hidden />
        )}
      </button>
    </form>
  );
}
