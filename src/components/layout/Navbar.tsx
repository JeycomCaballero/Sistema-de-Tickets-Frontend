"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Headset, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { authService } from "@/api/services/authService";

const CLASE_ACTIVO = "text-slate-900";
const CLASE_INACTIVO = "text-slate-500 transition-colors hover:text-slate-900";

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [menuUsuario, setMenuUsuario] = useState(false);

  const esAdmin = user?.rol === "admin";

  const links = [
    { href: "/", label: "Inicio", visible: true },
    { href: "/panel", label: "Mis solicitudes", visible: Boolean(accessToken) },
    { href: "/admin", label: "Consola", visible: esAdmin },
  ].filter((link) => link.visible);

  function alSalir() {
    if (refreshToken) authService.logout(refreshToken);
    logout();
    queryClient.clear();
    setMenuAbierto(false);
    setMenuUsuario(false);
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-10">
          <Link href="/" className="inline-flex items-center gap-2.5" onClick={() => setMenuAbierto(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Headset className="h-4.5 w-4.5" aria-hidden />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-slate-900">
              TicketFlow
            </span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium ${
                  pathname === link.href ? CLASE_ACTIVO : CLASE_INACTIVO
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {accessToken && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuUsuario((v) => !v)}
                aria-expanded={menuUsuario}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-lg border border-slate-200 py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-slate-300"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-100 text-xs font-semibold text-brand-800">
                  {user.nombre.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-32 truncate text-sm text-slate-700">
                  {user.nombre}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden />
              </button>

              {menuUsuario && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {user.email}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {user.rol === "admin" ? "Equipo de soporte" : "Cliente"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={alSalir}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/auth?mode=login"
                className="btn btn-ghost text-sm"
              >
                Iniciar sesión
              </Link>
              <Link href="/auth?mode=register" className="btn btn-primary text-sm">
                Abrir un ticket
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((v) => !v)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-px w-5 bg-slate-700 transition-transform ${
              menuAbierto ? "translate-y-[7px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-5 bg-slate-700 transition-opacity ${
              menuAbierto ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-px w-5 bg-slate-700 transition-transform ${
              menuAbierto ? "-translate-y-[7px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {menuAbierto && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 md:hidden">
          <nav aria-label="Móvil" className="flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuAbierto(false)}
                className={`text-sm font-medium ${
                  pathname === link.href ? CLASE_ACTIVO : CLASE_INACTIVO
                }`}
              >
                {link.label}
              </Link>
            ))}
            {accessToken && user ? (
              <button
                type="button"
                onClick={alSalir}
                className="flex items-center gap-2 self-start text-sm font-medium text-rose-600"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Cerrar sesión
              </button>
            ) : (
              <div className="flex flex-col gap-3 pt-1">
                <Link
                  href="/auth?mode=login"
                  onClick={() => setMenuAbierto(false)}
                  className="btn btn-outline w-full"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setMenuAbierto(false)}
                  className="btn btn-primary w-full"
                >
                  Abrir un ticket
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
