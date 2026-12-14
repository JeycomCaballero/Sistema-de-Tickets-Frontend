"use client";

import Link from "next/link";

export default function ErrorGlobal({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium text-brand-700">Vista no disponible</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        Esta página se detuvo de forma inesperada
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
        Tus datos están a salvo. Puedes volver a intentar o regresar al inicio.
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-slate-400">
          Código de referencia: {error.digest}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Reintentar
        </button>
        <Link href="/" className="btn btn-outline">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
