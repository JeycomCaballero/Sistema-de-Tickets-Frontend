"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { TicketCheck, LoaderCircle } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { traducirError } from "@/utils/helpers/error-messages";
import { authService } from "@/api/services/authService";
import type { Usuario } from "@/types/api.types";

const esquemaLogin = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});
type DatosLogin = z.infer<typeof esquemaLogin>;

const esquemaRegistro = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "La clave debe tener al menos 8 caracteres")
    .max(72, "Máximo 72 caracteres")
    .regex(/^\S+$/, "La clave no puede contener espacios"),
});
type DatosRegistro = z.infer<typeof esquemaRegistro>;

function AuthForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const router = useRouter();
  const queryClient = useQueryClient();
  const login = useAuthStore((state) => state.login);
  const [cargando, setCargando] = useState(false);

  const esLogin = mode !== "register";
  const [pestania, setPestania] = useState<"login" | "registro">(
    esLogin ? "login" : "registro",
  );

  const formLogin = useForm<DatosLogin>({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { email: "", password: "" },
  });

  const formRegistro = useForm<DatosRegistro>({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { nombre: "", email: "", password: "" },
  });

  function entrarEnLaApp(usuario: Usuario, token: string) {
    login(usuario, token);
    queryClient.clear();
    toast.success(`Hola, ${usuario.nombre}`, {
      description: usuario.rol === "admin" ? "Panel de administración disponible" : "Bienvenido a la mesa de soporte",
    });
    router.replace(usuario.rol === "admin" ? "/admin" : "/panel");
  }

  async function alIniciarSesion(datos: DatosLogin) {
    setCargando(true);
    try {
      const respuesta = await authService.login(datos.email, datos.password);
      entrarEnLaApp(respuesta.usuario, respuesta.token);
    } catch (error) {
      toast.error(traducirError(error));
    } finally {
      setCargando(false);
    }
  }

  async function alRegistrarme(datos: DatosRegistro) {
    setCargando(true);
    try {
      const respuesta = await authService.registro(datos);
      entrarEnLaApp(respuesta.usuario, respuesta.token);
    } catch (error) {
      toast.error(traducirError(error));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-default text-white">
            <TicketCheck className="h-5 w-5" aria-hidden />
          </span>
          <span className="font-mono text-lg font-semibold tracking-tight text-stone-900">
            TicketFlow
          </span>
        </Link>
        <p className="mt-3 text-sm text-stone-500">
          Mesa de soporte con clasificación por IA
        </p>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setPestania("login")}
            className={`rounded-md px-3 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
              pestania === "login"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setPestania("registro")}
            className={`rounded-md px-3 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
              pestania === "registro"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        {pestania === "login" ? (
          <form
            onSubmit={formLogin.handleSubmit(alIniciarSesion)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="email"
                className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
              >
                Correo
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@demo.com"
                className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
                {...formLogin.register("email")}
              />
              {formLogin.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {formLogin.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
              >
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
                {...formLogin.register("password")}
              />
              {formLogin.formState.errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {formLogin.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-default font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {cargando && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
              Entrar
            </button>
          </form>
        ) : (
          <form
            onSubmit={formRegistro.handleSubmit(alRegistrarme)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="nombre"
                className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
              >
                Nombre
              </label>
              <input
                id="nombre"
                type="text"
                autoComplete="name"
                placeholder="Ana Gómez"
                className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
                {...formRegistro.register("nombre")}
              />
              {formRegistro.formState.errors.nombre && (
                <p className="mt-1 text-xs text-red-600">
                  {formRegistro.formState.errors.nombre.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email-reg"
                className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
              >
                Correo
              </label>
              <input
                id="email-reg"
                type="email"
                autoComplete="email"
                placeholder="ana@empresa.com"
                className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
                {...formRegistro.register("email")}
              />
              {formRegistro.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {formRegistro.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password-reg"
                className="mb-1 block font-mono text-xs uppercase tracking-widest text-stone-500"
              >
                Contraseña
              </label>
              <input
                id="password-reg"
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres, sin espacios"
                className="w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors focus:border-brand-default focus:ring-2 focus:ring-brand-default/20"
                {...formRegistro.register("password")}
              />
              {formRegistro.formState.errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {formRegistro.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-default font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {cargando && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
              Crear cuenta
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center font-mono text-xs text-stone-400">
        Cuentas demo (con la BD configurada): admin@demo.com / admin123 · user@demo.com / user1234
      </p>
    </div>
  );
}

export function AuthScreen() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Suspense fallback={null}>
        <AuthForm />
      </Suspense>
    </section>
  );
}
