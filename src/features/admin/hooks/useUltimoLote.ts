"use client";

import { useQuery } from "@tanstack/react-query";
import { loteService } from "@/api/services/loteService";

export function useUltimoLote() {
  return useQuery({
    queryKey: ["lote", "ultimo"],
    queryFn: loteService.ultimo,
    retry: false,
    staleTime: 60_000,
  });
}
