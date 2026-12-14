"use client";

import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/api/services/ticketService";

export function useDetalleTicket(id: string | null, refetchInterval = 15_000) {
  return useQuery({
    queryKey: ["tickets", "detalle", id],
    queryFn: () => ticketService.detalle(id!),
    enabled: Boolean(id),
    refetchInterval,
  });
}
