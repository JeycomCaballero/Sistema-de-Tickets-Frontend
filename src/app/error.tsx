"use client";

export default function ErrorGlobal({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
        Error inesperado
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-stone-900">
        Algo se rompió en esta vista
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-500">
        {error.message || "Intenta de nuevo en unos momentos."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-brand-default px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark"
      >
        Reintentar
      </button>
    </section>
  );
}
