"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Send, X, ZoomIn } from "lucide-react";
import { useResponderTicket } from "../hooks/useResponderTicket";
import { useChatStream } from "../hooks/useChatStream";
import { haceCuanto } from "@/utils/formatters/dateFormatter";
import { urlImagen } from "@/api/services/ticketService";
import { avisarEscribiendo } from "@/api/services/chatService";
import { useAuthStore } from "@/store/authStore";
import type { ImagenAdjunta, RespuestaTicket } from "@/types/api.types";

const MAX_IMAGENES = 4;
const LIMITE_MB = 5;
const FORMATOS = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function Lightbox({
  imagen,
  onCerrar,
}: {
  imagen: ImagenAdjunta | null;
  onCerrar: () => void;
}) {
  useEffect(() => {
    if (!imagen) return;
    const alEscapar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alEscapar);
    return () => window.removeEventListener("keydown", alEscapar);
  }, [imagen, onCerrar]);

  if (!imagen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-label="Imagen ampliada"
    >
      <button
        type="button"
        onClick={onCerrar}
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
        aria-label="Cerrar imagen"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
      <img
        src={urlImagen(imagen.url)}
        alt={imagen.nombre}
        className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

function Miniatura({
  imagen,
  onAbrir,
}: {
  imagen: ImagenAdjunta;
  onAbrir: (img: ImagenAdjunta) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onAbrir(imagen)}
      className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
      aria-label={`Ampliar ${imagen.nombre}`}
    >
      <img
        src={urlImagen(imagen.url)}
        alt={imagen.nombre}
        className="h-20 w-20 object-cover transition-transform group-hover:scale-105"
        loading="lazy"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 opacity-0 transition-all group-hover:bg-slate-900/40 group-hover:opacity-100">
        <ZoomIn className="h-5 w-5 text-white" aria-hidden />
      </span>
    </button>
  );
}

function GaleriaImagenes({
  imagenes,
  esMia,
  onAbrir,
}: {
  imagenes: ImagenAdjunta[];
  esMia: boolean;
  onAbrir: (img: ImagenAdjunta) => void;
}) {
  if (!imagenes || imagenes.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {imagenes.map((img, i) => (
        <Miniatura key={`${img.url}-${i}`} imagen={img} onAbrir={onAbrir} />
      ))}
    </div>
  );
}

export function HiloRespuestas({ respuestas }: { respuestas: RespuestaTicket[] }) {
  const user = useAuthStore((s) => s.user);
  const [ampliada, setAmpliada] = useState<ImagenAdjunta | null>(null);

  if (respuestas.length === 0) {
    return (
      <>
        <p className="rounded-lg border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-400">
          Todavía no hay respuestas en este ticket.
        </p>
        <Lightbox imagen={ampliada} onCerrar={() => setAmpliada(null)} />
      </>
    );
  }

  return (
    <>
      <ol className="space-y-3">
        {respuestas.map((respuesta) => {
          const esMia = respuesta.autorId === user?.id;
          return (
            <li
              key={respuesta.id}
              className={`flex ${esMia ? "justify-end" : "justify-start"} ${
                respuesta.pendiente ? "opacity-60" : ""
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  esMia
                    ? "rounded-br-md bg-brand-700 text-white"
                    : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    esMia ? "text-brand-100" : "text-slate-500"
                  }`}
                >
                  {respuesta.esStaff ? "Equipo de soporte" : respuesta.autorNombre}
                  <span
                    className={`ml-2 font-normal ${
                      esMia ? "text-brand-200/80" : "text-slate-400"
                    }`}
                  >
                    {haceCuanto(respuesta.creadoEn)}
                  </span>
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                  {respuesta.mensaje}
                </p>
                {respuesta.imagenes && respuesta.imagenes.length > 0 && (
                  <GaleriaImagenes
                    imagenes={respuesta.imagenes}
                    esMia={esMia}
                    onAbrir={setAmpliada}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Lightbox imagen={ampliada} onCerrar={() => setAmpliada(null)} />
    </>
  );
}

export function CajaResponder({ ticketId }: { ticketId: string }) {
  const responder = useResponderTicket();
  const [mensaje, setMensaje] = useState("");
  const [pendientes, setPendientes] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const inputImagen = useRef<HTMLInputElement | null>(null);
  const ultimoAviso = useRef(0);

  useEffect(() => {
    return () => previews.forEach((p) => URL.revokeObjectURL(p));
  }, [previews]);

  function aceptarImagenes(lista: FileList | null) {
    if (!lista) return;
    const nuevas = Array.from(lista).filter((f) => {
      if (!FORMATOS.includes(f.type)) return false;
      if (f.size > LIMITE_MB * 1024 * 1024) return false;
      return true;
    });
    const espacio = MAX_IMAGENES - pendientes.length;
    const recortadas = nuevas.slice(0, espacio);
    setPendientes((act) => [...act, ...recortadas]);
    setPreviews((act) => [...act, ...recortadas.map((f) => URL.createObjectURL(f))]);
  }

  function quitarPendiente(i: number) {
    setPendientes((act) => act.filter((_, idx) => idx !== i));
    setPreviews((act) => {
      URL.revokeObjectURL(act[i]);
      return act.filter((_, idx) => idx !== i);
    });
  }

  function alCambiarTexto(texto: string) {
    setMensaje(texto);
    const ahora = Date.now();
    if (!texto.trim() || ahora - ultimoAviso.current < 2_500) return;
    ultimoAviso.current = ahora;
    // Por el WebSocket: sin petición HTTP por cada señal de escritura.
    avisarEscribiendo(ticketId);
  }

  function alEnviar(e: React.FormEvent) {
    e.preventDefault();
    const limpio = mensaje.trim();
    if (!limpio && pendientes.length === 0) return;
    const archivos = pendientes.length > 0 ? pendientes : undefined;

    // La caja se limpia YA: el mensaje entra al hilo al instante (optimista)
    // y queda lista para el siguiente. Si el servidor falla, se restaura lo
    // escrito y los adjuntos para que no se pierda nada.
    setMensaje("");
    setPendientes([]);
    setPreviews([]);
    if (inputImagen.current) inputImagen.current.value = "";

    responder.mutate(
      { id: ticketId, mensaje: limpio || "(imagen adjunta)", imagenes: archivos },
      {
        onError: () => {
          setMensaje(limpio);
          if (archivos) {
            setPendientes(archivos);
            // URLs nuevas: las anteriores quedaron revocadas al limpiar.
            setPreviews(archivos.map((f) => URL.createObjectURL(f)));
          }
        },
      },
    );
  }

  return (
    <form onSubmit={alEnviar} className="space-y-2">
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
          {previews.map((src, i) => (
            <div key={i} className="group relative">
              <img
                src={src}
                alt={`Vista previa ${i + 1}`}
                className="h-16 w-16 rounded-md border border-slate-200 object-cover"
              />
              <button
                type="button"
                onClick={() => quitarPendiente(i)}
                className="absolute -right-1 -top-1 rounded-full bg-slate-700 p-0.5 text-white shadow-sm transition-colors hover:bg-slate-900"
                aria-label="Quitar imagen"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <textarea
          value={mensaje}
          onChange={(e) => alCambiarTexto(e.target.value)}
          rows={2}
          placeholder="Escribe una respuesta…"
          aria-label="Escribir respuesta"
          className="input-base resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              alEnviar(e);
            }
          }}
        />
        <input
          ref={inputImagen}
          type="file"
          accept={FORMATOS.join(",")}
          multiple
          onChange={(e) => aceptarImagenes(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputImagen.current?.click()}
          disabled={pendientes.length >= MAX_IMAGENES}
          className="btn btn-outline h-10 w-11 shrink-0 px-0!"
          aria-label="Adjuntar imagen"
          title="Adjuntar imagen (jpg, png, gif, webp)"
        >
          <ImagePlus className="h-4 w-4" aria-hidden />
        </button>
        {/* El envío optimista no bloquea el botón: se pueden encadenar
            mensajes sin esperar la respuesta del servidor. */}
        <button
          type="submit"
          disabled={!mensaje.trim() && pendientes.length === 0}
          className="btn btn-primary h-10 w-11 shrink-0 px-0!"
          aria-label="Enviar respuesta"
        >
          {responder.isPending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Send className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>
    </form>
  );
}

export function ConversacionTicket({
  ticketId,
  respuestas,
  notaEstado,
}: {
  ticketId: string;
  respuestas: RespuestaTicket[];
  notaEstado?: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  const [escribiendo, setEscribiendo] = useState<{ nombre: string; ts: number } | null>(null);
  const finHilo = useRef<HTMLDivElement | null>(null);
  const pegadoAlFinal = useRef(true);

  useChatStream(ticketId, {
    onEscribiendo: (ev) => {
      if (ev.usuarioId === user?.id) return;
      setEscribiendo({ nombre: ev.nombre, ts: Date.now() });
    },
  });

  // Recuerda si el usuario está al final de la página: solo ahí tiene
  // sentido seguir el hilo; si subió a leer arriba, no se le mueve la vista.
  useEffect(() => {
    const alHacerScroll = () => {
      pegadoAlFinal.current =
        window.innerHeight + window.scrollY >=
        document.body.scrollHeight - 160;
    };
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    return () => window.removeEventListener("scroll", alHacerScroll);
  }, []);

  // Mensaje nuevo (propio o del otro lado): baja la vista suavemente.
  useEffect(() => {
    if (pegadoAlFinal.current) {
      finHilo.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }
  }, [respuestas.length, escribiendo]);

  useEffect(() => {
    if (!escribiendo) return;
    const temporizador = setTimeout(() => setEscribiendo(null), 4_000);
    return () => clearTimeout(temporizador);
  }, [escribiendo]);

  return (
    <section>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900">Conversación</h3>
        <p className="h-4 text-xs text-slate-500" aria-live="polite">
          {escribiendo ? `${escribiendo.nombre} está escribiendo…` : ""}
        </p>
      </div>
      <HiloRespuestas respuestas={respuestas} />
      <div ref={finHilo} aria-hidden />
      <div className="mt-4">
        <CajaResponder ticketId={ticketId} />
        {notaEstado}
      </div>
    </section>
  );
}
