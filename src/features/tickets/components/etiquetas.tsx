import {
  AlertTriangle,
  CircleCheck,
  Clock,
  CopyX,
  CreditCard,
  Layers,
  Lock,
  MessageSquareMore,
  ShieldAlert,
  Sparkles,
  Tag,
  UserCog,
  Wrench,
} from "lucide-react";
import type {
  Categoria,
  EstadoTicket,
  Fuente,
  OrigenTicket,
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
  invalidado: "Invalidado",
};

export const ETIQUETA_ORIGEN: Record<OrigenTicket, string> = {
  usuario: "Usuario",
  lote: "Lote",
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

export function BadgeOrigen({ origen }: { origen?: OrigenTicket | null }) {
  if (!origen) return null;
  if (origen === "usuario") {
    return (
      <Badge variante="outline">
        <UserCog className="h-3 w-3" aria-hidden />
        {ETIQUETA_ORIGEN.usuario}
      </Badge>
    );
  }
  return (
    <Badge variante="neutral">
      <Layers className="h-3 w-3" aria-hidden />
      {ETIQUETA_ORIGEN.lote}
    </Badge>
  );
}

export function BadgeInvalidado() {
  return (
    <Badge variante="danger">
      <CopyX className="h-3 w-3" aria-hidden />
      Invalidado
    </Badge>
  );
}

export function BadgeReasignado({
  original,
  reasignado,
}: {
  original: string;
  reasignado: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
      ID reasignado:{" "}
      <span className="font-mono line-through text-slate-400">{original}</span>
      <span aria-hidden>→</span>
      <span className="font-mono font-semibold">{reasignado}</span>
    </span>
  );
}
