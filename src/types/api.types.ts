export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export type Categoria = "acceso" | "facturacion" | "falla_tecnica" | "otro";
export type Prioridad = "alta" | "normal";
export type EstadoTicket = "abierto" | "en_proceso" | "resuelto";
export type Fuente = "gemini" | "local" | "precheck" | "error_ia";
export type Rol = "admin" | "user";

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

export interface Clasificacion {
  id: string;
  ticketId: string;
  categoria: Categoria;
  prioridad: Prioridad;
  revision: boolean;
  motivo: string;
  fuente: Fuente;
  creadoEn: string;
}

export interface Ticket {
  id: string;
  titulo?: string | null;
  texto: string;
  usuarioId?: string | null;
  estado: EstadoTicket;
  atendidoManual: boolean;
  creadoEn: string;
  clasificaciones?: Clasificacion[];
}

export interface RespuestaCrearTicket {
  ticket: Ticket;
  clasificacion: Clasificacion;
  requiereAtencionManual: boolean;
}

export interface ResultadoLote {
  id: string;
  categoria: Categoria;
  prioridad: Prioridad;
  revision: boolean;
  motivo: string;
}

export interface UsuarioAdmin {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}
