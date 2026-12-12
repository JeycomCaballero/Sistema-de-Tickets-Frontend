"use client";

import Link from "next/link";
import { ArrowRight, Bot, ClipboardList, ShieldAlert, Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const PASOS = [
  {
    icono: ClipboardList,
    titulo: "1. Se recibe el mensaje",
    texto:
      "El usuario escribe su solicitud en texto libre: sin formulario rígido, como llegaría a un equipo de soporte real.",
  },
  {
    icono: Bot,
    titulo: "2. La IA clasifica",
    texto:
      "El clasificador sugiere categoría (acceso, facturación, falla técnica u otro), prioridad y si hace falta revisión humana.",
  },
  {
    icono: ShieldAlert,
    titulo: "3. Se valida la salida",
    texto:
      "Toda salida se valida contra el dominio cerrado del reto. Si la IA falla o responde basura, el ticket pasa a revisión: nunca se pierde.",
  },
  {
    icono: Zap,
    titulo: "4. Enrutado al área",
    texto:
      "Con la clasificación, cada solicitud llega al área correcta y las críticas (operación detenida) suben a prioridad alta.",
  },
];

export default function HomePage() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <section className="bg-brand-darkest">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <p className="font-mono text-xs uppercase tracking-widest text-brand-light">
            Práctica SENA · Reto técnico con IA
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight text-white md:text-5xl">
            Cada solicitud de soporte,
            <span className="block text-brand-accent">al área correcta.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-300">
            TicketFlow lee los mensajes en texto libre del equipo de soporte y
            sugiere a qué área enviar cada solicitud, con prioridad y marca de
            revisión humana cuando el texto es ambiguo o el clasificador falla.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {token ? (
              <>
                <Link
                  href={user?.rol === "admin" ? "/admin" : "/panel"}
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-accent px-6 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-amber-600"
                >
                  Ir a mi panel
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/panel"
                  className="inline-flex h-12 items-center rounded-lg border border-stone-600 px-6 font-mono text-xs uppercase tracking-widest text-stone-200 transition-colors hover:border-stone-400"
                >
                  Crear un ticket
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/auth?mode=login"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-accent px-6 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-amber-600"
                >
                  Entrar a la demo
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/auth?mode=register"
                  className="inline-flex h-12 items-center rounded-lg border border-stone-600 px-6 font-mono text-xs uppercase tracking-widest text-stone-200 transition-colors hover:border-stone-400"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
          Cómo funciona
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900 md:text-3xl">
          El pipeline del reto, de punta a punta
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PASOS.map((paso) => (
            <article
              key={paso.titulo}
              className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-default/10 text-brand-default">
                <paso.icono className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-stone-900">
                {paso.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">
                {paso.texto}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-stone-200 bg-stone-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
                Categorías
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                acceso · facturacion · falla_tecnica · otro. Dominio cerrado,
                validado en cada salida.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
                Prioridad
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                alta solo si la operación está detenida y no hay alternativa;
                en los demás casos, normal.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
                Revisión humana
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                para textos ambiguos, vacíos o fallos del clasificador. Siempre
                con un motivo breve.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
