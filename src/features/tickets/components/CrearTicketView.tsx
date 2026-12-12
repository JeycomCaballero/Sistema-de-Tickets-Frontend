"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { crearTicketSchema, type DatosCrearTicket } from "../schemas/crearTicketSchema";
import { useCrearTicket } from "../hooks/useCrearTicket";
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
    }
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="font-mono text-xs uppercase tracking-widest text-stone-500">
        Nuevo ticket
      </h2>
      <p className="mt-1 text-sm text-stone-500">
        La IA lo clasifica al instante y sugiere si hace falta revisión humana.
      </p>

      <form onSubmit={form.handleSubmit(alEnviar)} className="mt-5 space-y-4" noValidate>
        <div>
          <label
            htmlFor="titulo"
            className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
          >
            Título (opcional)
          </label>
          <input
            id="titulo"
            type="text"
            placeholder="Resumen corto del problema"
            className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
            {...form.register("titulo")}
          />
          {form.formState.errors.titulo && (
            <p className="mt-1 text-xs text-red-600">
              {form.formState.errors.titulo.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="texto"
            className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
          >
            Mensaje
          </label>
          <textarea
            id="texto"
            rows={4}
            placeholder="Describe tu solicitud con el detalle que puedas…"
            className="w-full resize-y rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
            {...form.register("texto")}
          />
          <div className="mt-1 flex items-center justify-between">
            {form.formState.errors.texto ? (
              <p className="text-xs text-red-600">
                {form.formState.errors.texto.message}
              </p>
            ) : (
              <p className="text-xs text-stone-400">
                Un mensaje vacío se resuelve antes del clasificador (marca revisión).
              </p>
            )}
            <span className="font-mono text-xs text-stone-400">{caracteres}/4000</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={crear.isPending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-default font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark disabled:opacity-60 sm:w-auto sm:px-8"
        >
          {crear.isPending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Send className="h-4 w-4" aria-hidden />
          )}
          Enviar y clasificar
        </button>
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        {EJEMPLOS.map((ejemplo) => (
          <button
            key={ejemplo}
            type="button"
            onClick={() => form.setValue("texto", ejemplo)}
            className="max-w-full truncate rounded-full border border-stone-200 px-3 py-1 text-xs text-stone-500 transition-colors hover:border-brand-default hover:text-brand-default"
          >
            {ejemplo}
          </button>
        ))}
      </div>

      {ultimo && (
        <div className="mt-6 rounded-lg border border-brand-default/30 bg-brand-default/5 p-4">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-brand-default">
            <Sparkles className="h-4 w-4" aria-hidden />
            Clasificación de la IA
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-stone-400">Categoría</dt>
              <dd className="font-medium text-stone-900">{ultimo.clasificacion.categoria}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Prioridad</dt>
              <dd className="font-medium text-stone-900">{ultimo.clasificacion.prioridad}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Revisión humana</dt>
              <dd className="font-medium text-stone-900">
                {ultimo.clasificacion.revision ? "Sí" : "No"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-400">Fuente</dt>
              <dd className="font-mono text-xs font-medium text-stone-900">
                {ultimo.clasificacion.fuente}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            {ultimo.clasificacion.motivo}
          </p>
        </div>
      )}
    </section>
  );
}
