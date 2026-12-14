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

export function haceCuanto(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const fecha = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(fecha.getTime())) return "—";

  const segundos = Math.floor((Date.now() - fecha.getTime()) / 1000);
  if (segundos < 60) return "hace instantes";

  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `hace ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;

  const dias = Math.floor(horas / 24);
  if (dias < 30) return `hace ${dias} d`;

  return formatearFecha(fecha);
}
