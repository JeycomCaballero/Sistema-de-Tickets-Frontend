"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  Eye,
  LifeBuoy,
  Lock,
  Route,
  ShieldAlert,
  Sparkles,
  Tag,
  Timer,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const AREAS = [
  {
    icono: Lock,
    nombre: "Acceso",
    descripcion: "Ingresos bloqueados, contraseñas y verificación en dos pasos.",
  },
  {
    icono: CreditCard,
    nombre: "Facturación",
    descripcion: "Pagos, cobros duplicados, suscripciones y reembolsos.",
  },
  {
    icono: LifeBuoy,
    nombre: "Fallas técnicas",
    descripcion: "Errores del sistema, caídas y funciones que no responden.",
  },
  {
    icono: Tag,
    nombre: "Otras solicitudes",
    descripcion: "Consultas generales, mejoras y dudas que no encajan antes.",
  },
];

const PASOS = [
  {
    titulo: "Escribe tu solicitud",
    texto:
      "Sin formularios rígidos: cuenta el problema con tus palabras, como se lo contarías al equipo por chat.",
  },
  {
    titulo: "Se lee y clasifica al instante",
    texto:
      "El clasificador analiza el mensaje y sugiere área, prioridad y si hace falta que una persona lo revise.",
  },
  {
    titulo: "Se valida la sugerencia",
    texto:
      "Toda salida se contrasta con el catálogo cerrado de áreas y prioridades. Si algo no cuadra, el ticket pasa a revisión.",
  },
  {
    titulo: "Llega al área correcta",
    texto:
      "Las operaciones detenidas suben a prioridad alta y el resto se encamina a su área con su contexto completo.",
  },
];

export default function HomePage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <section className="relative overflow-hidden bg-slate-950">
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(13,148,136,0.45), transparent), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(13,148,136,0.2), transparent)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-brand-400" aria-hidden />
              Mesa de ayuda con clasificación automática
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-white md:text-5xl">
              Soporte técnico que responde desde el primer minuto
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-400">
              Escribe tu solicitud en texto libre. El sistema la lee, decide a
              qué área enviarla, marca la prioridad y avisa cuando hace falta
              revisión de una persona.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {accessToken ? (
                <Link
                  href={user?.rol === "admin" ? "/admin" : "/panel"}
                  className="btn btn-primary px-6 py-3 text-sm"
                >
                  Ir a mi panel
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth?mode=register"
                    className="btn btn-primary px-6 py-3 text-sm"
                  >
                    Abrir un ticket
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <Link
                    href="/auth?mode=login"
                    className="btn border border-white/20 px-6 py-3 text-sm text-white transition-colors hover:border-white/50"
                  >
                    Iniciar sesión
                  </Link>
                </>
              )}
            </div>

            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {[
                { valor: "4", etiqueta: "áreas de atención" },
                { valor: "< 2 h", etiqueta: "primera respuesta" },
                { valor: "24/7", etiqueta: "triage automático" },
              ].map((dato) => (
                <div key={dato.etiqueta}>
                  <dt className="sr-only">{dato.etiqueta}</dt>
                  <dd className="text-2xl font-semibold text-white">
                    {dato.valor}
                  </dd>
                  <dd className="mt-1 text-xs text-slate-400">{dato.etiqueta}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-2xl backdrop-blur">
              <div className="rounded-xl bg-slate-900 p-5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  <span className="ml-3 text-xs text-slate-500">
                    triage · entrada nueva
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-xs text-slate-500">Mensaje del cliente</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      “El sistema se cierra al confirmar pedidos y todas las
                      cajas están paradas.”
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-brand-500/20 bg-brand-500/10 p-3.5">
                    <Route className="h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-brand-300">
                        Fallas técnicas · Prioridad alta
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        Operación detenida sin alternativa
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-white/10 p-3.5">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-200">
                        Revisión humana
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        Se activa con textos ambiguos o vacíos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-white/10 p-3.5">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-200">
                        Salida validada
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        Área y prioridad dentro del catálogo
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="areas" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-brand-700">Áreas de atención</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Un catálogo cerrado, cero tickets perdidos
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-500">
            Cada solicitud se enruta a una de las cuatro áreas del equipo. Si el
            mensaje no encaja en las tres primeras, queda en solicitudes
            generales con revisión humana cuando corresponde.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS.map((area) => (
            <article
              key={area.nombre}
              className="group rounded-xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-brand-50 group-hover:text-brand-700">
                <area.icono className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">
                {area.nombre}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                {area.descripcion}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="como-funciona"
        className="border-y border-slate-200 bg-slate-50"
      >
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand-700">Cómo funciona</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              De tu mensaje al área correcta en cuatro pasos
            </h2>
          </div>

          <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {PASOS.map((paso, indice) => (
              <li key={paso.titulo} className="relative">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-200 bg-white text-sm font-semibold text-brand-700">
                  {indice + 1}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  {paso.titulo}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-slate-950 px-6 py-14 text-center sm:px-12">
          <Timer className="mx-auto h-8 w-8 text-brand-400" aria-hidden />
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            ¿Algo no funciona como debería?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
            Abre un ticket y recibe una primera clasificación inmediata, con el
            equipo correcto enterado desde el primer minuto.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={accessToken ? "/panel" : "/auth?mode=register"}
              className="btn btn-primary px-6 py-3 text-sm"
            >
              {accessToken ? "Ver mis solicitudes" : "Abrir mi primer ticket"}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/#como-funciona"
              className="btn border border-white/20 px-6 py-3 text-sm text-white transition-colors hover:border-white/50"
            >
              Conocer el proceso
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
