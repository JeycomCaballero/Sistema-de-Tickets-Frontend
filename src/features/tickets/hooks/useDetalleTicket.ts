"use client";

import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/api/services/ticketService";

/**
 * Sondeo de respaldo cada 30 s: el flujo en vivo (SSE) pinta los mensajes al
 * instante; esta consulta cubre una desconexión prolongada y refresca los
 * sellos de tiempo. Es la red de seguridad, no el camino principal.
 */
export function useDetalleTicket(id: string | null, refetchInterval = 30_000) {
  return useQuery({
    queryKey: ["tickets", "detalle", id],
    queryFn: () => ticketService.detalle(id!),
    enabled: Boolean(id),
    refetchInterval,
  });
}
