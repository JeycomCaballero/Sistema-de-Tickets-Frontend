import type { LucideIcon } from "lucide-react";

type Tono = "brand" | "amber" | "rose" | "slate" | "emerald";

const TONOS: Record<Tono, { fondo: string; icono: string }> = {
  brand: { fondo: "bg-brand-50", icono: "text-brand-700" },
  amber: { fondo: "bg-amber-50", icono: "text-amber-600" },
  rose: { fondo: "bg-rose-50", icono: "text-rose-600" },
  slate: { fondo: "bg-slate-100", icono: "text-slate-500" },
  emerald: { fondo: "bg-emerald-50", icono: "text-emerald-600" },
};

export function StatCard({
  etiqueta,
  valor,
  icono: Icono,
  tono = "slate",
  detalle,
}: {
  etiqueta: string;
  valor: number | string;
  icono: LucideIcon;
  tono?: Tono;
  detalle?: string;
}) {
  const tonoClases = TONOS[tono];
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-500">{etiqueta}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            {valor}
          </p>
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tonoClases.fondo}`}
        >
          <Icono className={`h-5 w-5 ${tonoClases.icono}`} aria-hidden />
        </span>
      </div>
      {detalle && <p className="mt-2 text-xs text-slate-400">{detalle}</p>}
    </div>
  );
}
