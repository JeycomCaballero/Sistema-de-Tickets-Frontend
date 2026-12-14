"use client";

import { useEstadisticas } from "../hooks/useEstadisticas";
import { StatCard } from "@/components/ui/stat-card";
import { AlertTriangle, CircleCheck, Clock, Inbox, ShieldAlert } from "lucide-react";

export function EstadisticasCards() {
  const { data: stats } = useEstadisticas();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        etiqueta="Sin atender"
        valor={(stats?.abiertos ?? 0) + (stats?.enProceso ?? 0)}
        icono={Inbox}
        tono="slate"
        detalle={`${stats?.abiertos ?? 0} abiertos · ${stats?.enProceso ?? 0} en proceso`}
      />
      <StatCard
        etiqueta="Resueltos"
        valor={stats?.resueltos ?? 0}
        icono={CircleCheck}
        tono="emerald"
      />
      <StatCard
        etiqueta="Prioridad alta"
        valor={stats?.altaPrioridad ?? 0}
        icono={AlertTriangle}
        tono="amber"
        detalle="Operación detenida"
      />
      <StatCard
        etiqueta="En revisión"
        valor={stats?.enRevision ?? 0}
        icono={ShieldAlert}
        tono="rose"
        detalle="Ambiguos o fallo de IA"
      />
      <StatCard
        etiqueta="Total históricos"
        valor={stats?.total ?? 0}
        icono={Clock}
        tono="brand"
        detalle={`${stats?.delLote ?? 0} del lote · ${Math.max((stats?.total ?? 0) - (stats?.delLote ?? 0), 0)} de usuario`}
      />
    </div>
  );
}
