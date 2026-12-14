"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Headset, LoaderCircle } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { traducirError } from "@/utils/helpers/error-messages";
import { authService } from "@/api/services/authService";
import type { Usuario } from "@/types/api.types";

const esquemaLogin = z.object({
  email: z.string().email("Correo inválido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});
type DatosLogin = z.infer<typeof esquemaLogin>;

const esquemaRegistro = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Correo inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "Máximo 72 caracteres")
    .regex(/^\S+$/, "La contraseña no puede contener espacios")
    .regex(/[A-Za-z]/, "Incluye al menos una letra")
    .regex(/[0-9]/, "Incluye al menos un número"),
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

  function entrarEnLaApp(usuario: Usuario, accessToken: string, refreshToken: string) {
    login(usuario, accessToken, refreshToken);
    queryClient.clear();
    toast.success(`Hola, ${usuario.nombre}`, {
      description:
        usuario.rol === "admin"
          ? "Consola del equipo de soporte disponible"
          : "Bienvenido al centro de soporte",
    });
    router.replace(usuario.rol === "admin" ? "/admin" : "/panel");
  }

  async function alIniciarSesion(datos: DatosLogin) {
    setCargando(true);
    try {
      const respuesta = await authService.login(datos.email, datos.password);
      entrarEnLaApp(respuesta.usuario, respuesta.accessToken, respuesta.refreshToken);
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
      entrarEnLaApp(respuesta.usuario, respuesta.accessToken, respuesta.refreshToken);
    } catch (error) {
      toast.error(traducirError(error));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center justify-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700 text-white">
            <Headset className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            TicketFlow
          </span>
        </Link>
        <p className="mt-3 text-sm text-slate-500">
          Centro de soporte técnico
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPestania("login")}
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              pestania === "login"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => setPestania("registro")}
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              pestania === "registro"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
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
              <label htmlFor="email" className="label-base">
                Correo
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@empresa.com"
                className="input-base"
                {...formLogin.register("email")}
              />
              {formLogin.formState.errors.email && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {formLogin.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="label-base">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-base"
                {...formLogin.register("password")}
              />
              {formLogin.formState.errors.password && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {formLogin.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="btn btn-primary h-11 w-full"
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
              <label htmlFor="nombre" className="label-base">
                Nombre
              </label>
              <input
                id="nombre"
                type="text"
                autoComplete="name"
                placeholder="Ana Gómez"
                className="input-base"
                {...formRegistro.register("nombre")}
              />
              {formRegistro.formState.errors.nombre && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {formRegistro.formState.errors.nombre.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email-reg" className="label-base">
                Correo
              </label>
              <input
                id="email-reg"
                type="email"
                autoComplete="email"
                placeholder="ana@empresa.com"
                className="input-base"
                {...formRegistro.register("email")}
              />
              {formRegistro.formState.errors.email && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {formRegistro.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password-reg" className="label-base">
                Contraseña
              </label>
              <input
                id="password-reg"
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres, con letra y número"
                className="input-base"
                {...formRegistro.register("password")}
              />
              {formRegistro.formState.errors.password && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {formRegistro.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="btn btn-primary h-11 w-full"
            >
              {cargando && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
              Crear cuenta
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Al continuar aceptas que el equipo de soporte trate tus datos según la
        política interna de la compañía.
      </p>
    </div>
  );
}

export function AuthScreen() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-16">
      <Suspense fallback={null}>
        <AuthForm />
      </Suspense>
    </section>
  );
}
