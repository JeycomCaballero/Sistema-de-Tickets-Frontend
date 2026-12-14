"use client";

import { useQuery } from "@tanstack/react-query";
import { ticketService } from "@/api/services/ticketService";

export function useMisTickets() {
  return useQuery({
    queryKey: ["tickets", "mios"],
    queryFn: ticketService.mios,
    refetchInterval: 30_000,
  });
}
