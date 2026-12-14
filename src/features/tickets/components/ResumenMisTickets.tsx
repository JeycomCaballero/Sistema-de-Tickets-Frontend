"use client";

import { useMemo } from "react";
import { CircleCheck, Clock, Inbox } from "lucide-react";
import { useMisTickets } from "../hooks/useMisTickets";
import { StatCard } from "@/components/ui/stat-card";

export function ResumenMisTickets() {
  const { data: tickets } = useMisTickets();

  const conteo = useMemo(() => {
    const base = { abiertos: 0, enProceso: 0, resueltos: 0 };
    for (const ticket of tickets ?? []) {
      if (ticket.estado === "abierto") base.abiertos++;
      else if (ticket.estado === "en_proceso") base.enProceso++;
      else base.resueltos++;
    }
    return base;
  }, [tickets]);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        etiqueta="Abiertos"
        valor={conteo.abiertos}
        icono={Inbox}
        tono="slate"
      />
      <StatCard
        etiqueta="En proceso"
        valor={conteo.enProceso}
        icono={Clock}
        tono="brand"
      />
      <StatCard
        etiqueta="Resueltos"
        valor={conteo.resueltos}
        icono={CircleCheck}
        tono="emerald"
      />
    </div>
  );
}
