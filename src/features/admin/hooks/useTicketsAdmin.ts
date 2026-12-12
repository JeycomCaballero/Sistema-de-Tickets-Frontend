"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ticketService, type FiltrosTickets } from "@/api/services/ticketService";

export function useTicketsAdmin() {
  const [filtros, setFiltros] = useState<FiltrosTickets>({});

  const consulta = useQuery({
    queryKey: ["tickets", "admin", filtros],
    queryFn: () => ticketService.todos(filtros),
  });

  return { ...consulta, filtros, setFiltros };
}
