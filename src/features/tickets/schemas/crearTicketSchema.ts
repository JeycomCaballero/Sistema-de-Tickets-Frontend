import { z } from "zod";

export const crearTicketSchema = z.object({
  titulo: z.string().max(120, "El título no puede pasar de 120 caracteres").optional().or(z.literal("")),
  texto: z
    .string()
    .max(4000, "El texto no puede pasar de 4000 caracteres")
    .refine((v) => v.trim().length > 0, {
      message: "Describe tu solicitud (no puede estar vacía)",
    }),
});

export type DatosCrearTicket = z.infer<typeof crearTicketSchema>;
