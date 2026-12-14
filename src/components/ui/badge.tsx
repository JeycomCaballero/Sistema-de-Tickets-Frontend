import type { ReactNode } from "react";

type Variante =
  | "neutral"
  | "brand"
  | "warning"
  | "danger"
  | "success"
  | "outline";

const VARIANTES: Record<Variante, string> = {
  neutral: "bg-slate-100 text-slate-700",
  brand: "bg-brand-50 text-brand-800",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-rose-50 text-rose-700",
  success: "bg-emerald-50 text-emerald-700",
  outline: "border border-slate-200 bg-white text-slate-600",
};

export function Badge({
  children,
  variante = "neutral",
  className = "",
}: {
  children: ReactNode;
  variante?: Variante;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${VARIANTES[variante]} ${className}`}
    >
      {children}
    </span>
  );
}
