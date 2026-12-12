"use client";

import { useState } from "react";
import { ProtegerRuta } from "@/features/auth/components/ProtegerRuta";
import { AdminTicketsView } from "@/features/admin/components/AdminTicketsView";
import { LoteView } from "@/features/admin/components/LoteView";
import { UsuariosView } from "@/features/admin/components/UsuariosView";

type Pestania = "tickets" | "lote" | "usuarios";

const PESTANAS: { id: Pestania; etiqueta: string }[] = [
  { id: "tickets", etiqueta: "Tickets" },
  { id: "lote", etiqueta: "Lote del reto" },
  { id: "usuarios", etiqueta: "Usuarios" },
];

export default function AdminPage() {
  const [pestania, setPestania] = useState<Pestania>("tickets");

  return (
    <ProtegerRuta roles={["admin"]}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-400">
          Panel · Administración
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-stone-900 md:text-3xl">
          Todos los tickets y el lote del reto
        </h1>

        <div className="mt-6 mb-8 flex gap-1 rounded-lg bg-stone-100 p-1 sm:inline-flex">
          {PESTANAS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPestania(p.id)}
              className={`rounded-md px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                pestania === p.id
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              {p.etiqueta}
            </button>
          ))}
        </div>

        {pestania === "tickets" && <AdminTicketsView />}
        {pestania === "lote" && <LoteView />}
        {pestania === "usuarios" && <UsuariosView />}
      </div>
    </ProtegerRuta>
  );
}
