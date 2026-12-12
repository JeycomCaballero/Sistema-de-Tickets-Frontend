export function formatearFecha(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const fecha = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
