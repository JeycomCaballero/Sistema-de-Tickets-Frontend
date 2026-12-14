"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { crearTicketSchema, type DatosCrearTicket } from "../schemas/crearTicketSchema";
import { useCrearTicket } from "../hooks/useCrearTicket";
import { BadgeCategoria, BadgePrioridad, BadgeRevision } from "./etiquetas";
import type { RespuestaCrearTicket } from "@/types/api.types";

const EJEMPLOS = [
  "No puedo iniciar sesión desde mi celular, rechaza mi contraseña.",
  "Me cobraron dos veces la suscripción de este mes.",
  "El sistema se cierra al confirmar pedidos y todas las cajas están paradas.",
  "Desde ayer me sale un aviso raro y no sé qué hacer.",
];

export function CrearTicketView() {
  const crear = useCrearTicket();
  const [ultimo, setUltimo] = useState<RespuestaCrearTicket | null>(null);

  const form = useForm<DatosCrearTicket>({
    resolver: zodResolver(crearTicketSchema),
    defaultValues: { titulo: "", texto: "" },
  });

  const texto = form.watch("texto");
  const caracteres = texto?.length ?? 0;

  async function alEnviar(datos: DatosCrearTicket) {
    try {
      const respuesta = await crear.mutateAsync({
        titulo: datos.titulo?.trim() || undefined,
        texto: datos.texto,
      });
      setUltimo(respuesta);
      form.reset();
    } catch {
      setUltimo(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h2 className="text-sm font-semibold text-slate-900">Nueva solicitud</h2>
      <p className="mt-1 text-sm text-slate-500">
        Describe el problema con tus palabras. El clasificador propone el área
        y la prioridad al enviar.
      </p>

      <form onSubmit={form.handleSubmit(alEnviar)} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor="titulo" className="label-base">
            Asunto <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <input
            id="titulo"
            type="text"
            placeholder="Resumen corto del problema"
            className="input-base"
            {...form.register("titulo")}
          />
          {form.formState.errors.titulo && (
            <p className="mt-1.5 text-xs text-rose-600">
              {form.formState.errors.titulo.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="texto" className="label-base">
            Mensaje
          </label>
          <textarea
            id="texto"
            rows={4}
            placeholder="Cuenta qué pasó, desde cuándo y qué has intentado…"
            className="input-base resize-y"
            {...form.register("texto")}
          />
          <div className="mt-1.5 flex items-center justify-between">
            {form.formState.errors.texto ? (
              <p className="text-xs text-rose-600">
                {form.formState.errors.texto.message}
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Un mensaje vacío se resuelve antes del clasificador y pasa a revisión.
              </p>
            )}
            <span className="text-xs text-slate-400">{caracteres}/4000</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Prueba con:</span>
          {EJEMPLOS.map((ejemplo) => (
            <button
              key={ejemplo}
              type="button"
              onClick={() => form.setValue("texto", ejemplo)}
              className="max-w-full truncate rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500 transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              {ejemplo}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={crear.isPending}
          className="btn btn-primary h-11 sm:w-auto sm:px-8"
        >
          {crear.isPending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Send className="h-4 w-4" aria-hidden />
          )}
          Enviar y clasificar
        </button>
      </form>

      {ultimo && (
        <div className="animar-fila mt-5 rounded-xl border border-brand-200 bg-brand-50/60 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-brand-800">
            <Sparkles className="h-4 w-4" aria-hidden />
            Tu solicitud quedó registrada
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <BadgeCategoria categoria={ultimo.clasificacion.categoria} />
            <BadgePrioridad prioridad={ultimo.clasificacion.prioridad} />
            <BadgeRevision revision={ultimo.clasificacion.revision} />
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            {ultimo.clasificacion.motivo}
          </p>
          {ultimo.requiereAtencionManual && (
            <p className="mt-2 text-xs text-slate-500">
              El equipo lo revisará personalmente por su prioridad o ambigüedad.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
