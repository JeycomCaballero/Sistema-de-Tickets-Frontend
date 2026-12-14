"use client";

import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/api/services/ticketService";

export function useEstadisticas() {
  return useQuery({
    queryKey: ["tickets", "estadisticas"],
    queryFn: ticketService.estadisticas,
    refetchInterval: 30_000,
  });
}
