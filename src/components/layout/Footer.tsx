export function Footer() {
  return (
    <footer className="mt-16 bg-brand-darkest text-stone-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm font-semibold tracking-tight text-white">
            TicketFlow
          </p>
          <p className="mt-1 text-xs text-stone-400">
            Práctica SENA · Clasificación de solicitudes de soporte con IA
          </p>
        </div>
        <div className="flex flex-col gap-1 font-mono text-xs text-stone-400 md:text-right">
          <span>Back: NestJS 12 + TypeORM + PostgreSQL</span>
          <span>Front: Next.js 16 + React Query + Zustand</span>
          <span>IA: Gemini en vivo o simulación local</span>
        </div>
      </div>
    </footer>
  );
}
