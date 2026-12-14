import type { ApiErrorBody } from "@/types/api.types";

const MENSAJES_POR_STATUS: Record<number, string> = {
  400: "Revisa los datos que enviaste.",
  401: "Tu sesión expiró. Inicia sesión de nuevo.",
  403: "No tienes permiso para esta acción.",
  404: "No encontramos lo que buscabas.",
  409: "Hubo un conflicto con los datos. Refresca e intenta otra vez.",
  413: "El archivo es demasiado grande.",
  429: "Hiciste demasiadas peticiones seguidas. Espera un minuto e inténtalo otra vez.",
  500: "El servidor tuvo un problema. Intenta en unos momentos.",
};

const MENSAJES_POR_CODIGO: Record<string, string> = {
  DATOS_INVALIDOS:
    "Los datos enviados no tienen el formato esperado. Refresca la página e inténtalo de nuevo.",
  DEMASIADAS_SOLICITUDES:
    "Estás haciendo muchas acciones seguidas. Espera un momento e inténtalo otra vez.",
  ERROR_INESPERADO: "Algo salió inesperado. Intenta de nuevo en unos momentos.",
  LOTE_NO_DISPONIBLE: "Todavía no se ha ejecutado ningún lote.",
};

export function traducirError(error: unknown): string {
  const e = error as {
    response?: { data?: ApiErrorBody; status?: number };
    message?: string;
  };
  const data = e.response?.data;

  if (data?.message) {
    if (typeof data.message === "string" && MENSAJES_POR_CODIGO[data.code ?? ""]) {
      return MENSAJES_POR_CODIGO[data.code ?? ""]!;
    }
    if (typeof data.message === "string") return data.message;
    if (Array.isArray(data.message) && data.message.length > 0)
      return data.message[0]!;
  }

  const status = e.response?.status ?? data?.statusCode;
  if (status && MENSAJES_POR_STATUS[status]) return MENSAJES_POR_STATUS[status]!;

  if (!e.response)
    return "No pudimos conectar con el servidor. Verifica que la API esté corriendo.";

  return "Algo salió inesperado. Intenta de nuevo en unos momentos.";
}

export function logTecnico(mensaje: string, error?: unknown) {
  if (typeof console !== "undefined") {
    console.error("[detalle técnico]", mensaje, error ?? "");
  }
}
