"use client";

import { useState } from "react";
import { ProtegerRuta } from "@/features/auth/components/ProtegerRuta";
import { EstadisticasCards } from "@/features/admin/components/EstadisticasCards";
import { AdminTicketsView } from "@/features/admin/components/AdminTicketsView";
import { ClasificadorEnVivo } from "@/features/admin/components/ClasificadorEnVivo";
import { LoteView } from "@/features/admin/components/LoteView";
import { UsuariosView } from "@/features/admin/components/UsuariosView";

type Pestania = "cola" | "clasificacion" | "lote" | "usuarios";

const PESTANAS: { id: Pestania; etiqueta: string }[] = [
  { id: "cola", etiqueta: "Historial de tickets" },
  { id: "clasificacion", etiqueta: "Clasificación IA" },
  { id: "lote", etiqueta: "Lotes" },
  { id: "usuarios", etiqueta: "Usuarios" },
];

export default function AdminPage() {
  const [pestania, setPestania] = useState<Pestania>("cola");

  return (
    <ProtegerRuta roles={["admin"]}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm text-slate-500">Consola del equipo</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
          Mesa de soporte
        </h1>

        <div className="mt-8">
          <EstadisticasCards />
        </div>

        <div className="mt-8 mb-6 flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 sm:inline-flex">
          {PESTANAS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPestania(p.id)}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                pestania === p.id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {p.etiqueta}
            </button>
          ))}
        </div>

        {pestania === "cola" && <AdminTicketsView />}
        {pestania === "clasificacion" && <ClasificadorEnVivo />}
        {pestania === "lote" && <LoteView />}
        {pestania === "usuarios" && <UsuariosView />}
      </div>
    </ProtegerRuta>
  );
}
