import Link from "next/link";

const COLUMNAS: { titulo: string; enlaces: { label: string; href: string }[] }[] = [
  {
    titulo: "Producto",
    enlaces: [
      { label: "Cómo funciona", href: "/#como-funciona" },
      { label: "Áreas de atención", href: "/#areas" },
      { label: "Abrir un ticket", href: "/auth?mode=register" },
    ],
  },
  {
    titulo: "Soporte",
    enlaces: [
      { label: "Iniciar sesión", href: "/auth?mode=login" },
      { label: "Mis solicitudes", href: "/panel" },
      { label: "Consola del equipo", href: "/admin" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-sm font-semibold tracking-tight text-slate-900">
              TicketFlow
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              Centro de soporte técnico con clasificación automática de
              solicitudes. Cada mensaje llega al área correcta desde el primer
              minuto.
            </p>
          </div>

          {COLUMNAS.map((columna) => (
            <nav key={columna.titulo} aria-label={columna.titulo}>
              <p className="text-sm font-semibold text-slate-900">
                {columna.titulo}
              </p>
              <ul className="mt-3 space-y-2.5">
                {columna.enlaces.map((enlace) => (
                  <li key={enlace.label}>
                    <Link
                      href={enlace.href}
                      className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                    >
                      {enlace.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 TicketFlow. Todos los derechos reservados.</p>
          <p>Tiempo de primera respuesta: menos de 2 horas hábiles.</p>
        </div>
      </div>
    </footer>
  );
}
