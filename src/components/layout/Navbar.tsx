"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TicketCheck } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useQueryClient } from "@tanstack/react-query";

const ACTIVO = "text-stone-900 border-b border-stone-900 pb-0.5";
const INACTIVO = "text-stone-500 hover:text-stone-900 transition-colors";

function clases(activo: boolean) {
  return `font-mono text-xs uppercase tracking-widest transition-colors ${
    activo ? ACTIVO : INACTIVO
  }`;
}

export function Navbar() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const esAdmin = user?.rol === "admin";

  const links = [
    { href: "/", label: "Inicio", visible: true },
    { href: "/panel", label: "Mis tickets", visible: Boolean(token) },
    { href: "/admin", label: "Admin", visible: esAdmin },
  ];

  function alSalir() {
    logout();
    queryClient.clear();
    setMenuAbierto(false);
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-default text-white">
              <TicketCheck className="h-4 w-4" aria-hidden />
            </span>
            <span className="font-mono text-sm font-semibold tracking-tight text-stone-900">
              TicketFlow
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
            {links
              .filter((link) => link.visible)
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clases(pathname === link.href)}
                >
                  {link.label}
                </Link>
              ))}
          </nav>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {token ? (
            <>
              <span className="max-w-40 truncate text-xs text-stone-400">
                {user?.nombre} · <span className="font-mono">{user?.rol}</span>
              </span>
              <button
                type="button"
                onClick={alSalir}
                className="rounded-lg border border-stone-200 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-stone-600 transition-colors hover:border-stone-900 hover:text-stone-900"
              >
                Salir
              </button>
            </>
          ) : (
            <Link
              href="/auth?mode=login"
              className="rounded-lg bg-brand-default px-4 py-2 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark"
            >
              Entrar
            </Link>
          )}
        </div>

        <button
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((v) => !v)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span className={`h-px w-5 bg-stone-700 transition-transform ${menuAbierto ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-px w-5 bg-stone-700 transition-opacity ${menuAbierto ? "opacity-0" : ""}`} />
          <span className={`h-px w-5 bg-stone-700 transition-transform ${menuAbierto ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>

      {menuAbierto && (
        <div className="border-t border-stone-200 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav aria-label="Móvil" className="flex flex-col gap-3">
            {links
              .filter((link) => link.visible)
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuAbierto(false)}
                  className={clases(pathname === link.href)}
                >
                  {link.label}
                </Link>
              ))}
            {token ? (
              <button
                type="button"
                onClick={alSalir}
                className="mt-2 self-start rounded-lg border border-stone-200 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-stone-600"
              >
                Salir
              </button>
            ) : (
              <Link
                href="/auth?mode=login"
                onClick={() => setMenuAbierto(false)}
                className="mt-2 self-start rounded-lg bg-brand-default px-4 py-2 font-mono text-xs uppercase tracking-widest text-white"
              >
                Entrar
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
