"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ticketService, type FiltrosTickets } from "@/api/services/ticketService";

export function useTicketsAdmin() {
  const [filtros, setFiltros] = useState<FiltrosTickets>({});

  const consulta = useQuery({
    queryKey: ["tickets", "admin", filtros],
    queryFn: () => ticketService.todos(filtros),
    refetchInterval: 30_000,
  });

  return { ...consulta, filtros, setFiltros };
}
