import {
  AlertTriangle,
  CircleCheck,
  Clock,
  CreditCard,
  Lock,
  MessageSquareMore,
  ShieldAlert,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import type {
  Categoria,
  EstadoTicket,
  Fuente,
  Prioridad,
} from "@/types/api.types";
import { Badge } from "@/components/ui/badge";

export const ETIQUETA_CATEGORIA: Record<Categoria, string> = {
  acceso: "Acceso",
  facturacion: "Facturación",
  falla_tecnica: "Falla técnica",
  otro: "Otra solicitud",
};

export const ICONO_CATEGORIA: Record<Categoria, typeof Lock> = {
  acceso: Lock,
  facturacion: CreditCard,
  falla_tecnica: Wrench,
  otro: Tag,
};

export const ETIQUETA_ESTADO: Record<EstadoTicket, string> = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
};

export const VARIANTE_ESTADO: Record<EstadoTicket, "neutral" | "brand" | "success"> = {
  abierto: "neutral",
  en_proceso: "brand",
  resuelto: "success",
};

export const ETIQUETA_FUENTE: Record<Fuente, string> = {
  gemini: "Gemini",
  local: "Reglas locales",
  precheck: "Prechequeo",
  error_ia: "Fallo de IA",
};

export function BadgeCategoria({ categoria }: { categoria: Categoria }) {
  const Icono = ICONO_CATEGORIA[categoria];
  return (
    <Badge variante="neutral">
      <Icono className="h-3 w-3" aria-hidden />
      {ETIQUETA_CATEGORIA[categoria]}
    </Badge>
  );
}

export function BadgeEstado({ estado }: { estado: EstadoTicket }) {
  return <Badge variante={VARIANTE_ESTADO[estado]}>{ETIQUETA_ESTADO[estado]}</Badge>;
}

export function BadgePrioridad({ prioridad }: { prioridad: Prioridad }) {
  if (prioridad === "normal") {
    return (
      <Badge variante="neutral">
        <Clock className="h-3 w-3" aria-hidden />
        Prioridad normal
      </Badge>
    );
  }
  return (
    <Badge variante="warning">
      <AlertTriangle className="h-3 w-3" aria-hidden />
      Prioridad alta
    </Badge>
  );
}

export function BadgeRevision({ revision }: { revision: boolean }) {
  if (!revision) return null;
  return (
    <Badge variante="danger">
      <ShieldAlert className="h-3 w-3" aria-hidden />
      Revisión humana
    </Badge>
  );
}

export function BadgeFuente({ fuente }: { fuente: Fuente }) {
  if (fuente === "gemini") {
    return (
      <Badge variante="brand">
        <Sparkles className="h-3 w-3" aria-hidden />
        {ETIQUETA_FUENTE.gemini}
      </Badge>
    );
  }
  if (fuente === "error_ia") {
    return (
      <Badge variante="danger">
        <AlertTriangle className="h-3 w-3" aria-hidden />
        {ETIQUETA_FUENTE.error_ia}
      </Badge>
    );
  }
  return (
    <Badge variante="outline">
      <CircleCheck className="h-3 w-3" aria-hidden />
      {ETIQUETA_FUENTE[fuente]}
    </Badge>
  );
}

export function BadgeRespuestas({ total }: { total?: number }) {
  if (!total) return null;
  return (
    <Badge variante="outline">
      <MessageSquareMore className="h-3 w-3" aria-hidden />
      {total}
    </Badge>
  );
}
