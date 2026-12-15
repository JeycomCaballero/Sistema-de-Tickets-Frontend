export interface ApiErrorBody {
  statusCode: number;
  code?: string;
  message: string | string[];
  detalles?: Record<string, unknown>;
}

export type Categoria = "acceso" | "facturacion" | "falla_tecnica" | "otro";
export type Prioridad = "alta" | "normal";
export type EstadoTicket = "abierto" | "en_proceso" | "resuelto";
export type Fuente = "gemini" | "local" | "precheck" | "error_ia" | "invalidado";
export type Rol = "admin" | "user";
export type OrigenTicket = "usuario" | "lote";

export interface ImagenAdjunta {
  url: string;
  nombre: string;
  tipo: string;
  tamano: number;
}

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
  intercambioIa?: IntercambioIa;
}

export interface IntercambioIa {
  ts?: string;
  modo?: string;
  modelo?: string;
  prompt?: string;
  respuestaCruda?: string;
  error?: string;
  salidaParseada?: Record<string, unknown>;
  resultadoSimulado?: Record<string, unknown>;
  rotaciones?: { de: string; causa: string }[];
}

export interface RespuestaTicket {
  id: string;
  ticketId: string;
  autorId?: string | null;
  autorNombre: string;
  esStaff: boolean;
  mensaje: string;
  imagenes?: ImagenAdjunta[] | null;
  creadoEn: string;
  /** Solo en la copia optimista: true hasta que el servidor confirma. */
  pendiente?: boolean;
}

export interface Ticket {
  id: string;
  titulo?: string | null;
  texto: string;
  usuarioId?: string | null;
  estado: EstadoTicket;
  atendidoManual: boolean;
  idExterno?: string | null;
  origen?: OrigenTicket;
  creadoEn: string;
  totalRespuestas?: number;
  cliente?: { nombre: string; email: string } | null;
  clasificaciones?: Clasificacion[];
  respuestas?: RespuestaTicket[];
}

export interface TicketDetalle extends Ticket {
  autor?: { nombre: string; email: string } | null;
  respuestas: RespuestaTicket[];
  clasificaciones: Clasificacion[];
}

export interface RespuestaCrearTicket {
  ticket: Ticket;
  clasificacion: Clasificacion;
  requiereAtencionManual: boolean;
}

export interface ResultadoLote {
  id: string;
  categoria: Categoria | "";
  prioridad: Prioridad | "";
  revision: boolean;
  motivo: string;
  fuente: Fuente;
  ms: number;
  invalidado?: boolean;
  motivoInvalidacion?: string;
  idOriginal?: string;
  idReasignado?: string;
  ticketId?: string;
}

export interface EjecucionLote {
  id: string;
  total: number;
  totalAlta: number;
  totalRevision: number;
  totalInvalidados: number;
  totalReasignados: number;
  duracionMs: number;
  creadoEn: string;
  nombreArchivo?: string | null;
  resultados: ResultadoLote[];
}

export interface EstadisticasTickets {
  total: number;
  abiertos: number;
  enProceso: number;
  resueltos: number;
  delLote: number;
  altaPrioridad: number;
  enRevision: number;
  porCategoria: Record<string, number>;
}

export interface UsuarioAdmin {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

export interface ResultadoAnalisis {
  categoria: Categoria;
  prioridad: Prioridad;
  revision: boolean;
  motivo: string;
  fuente: Fuente;
  intercambioIa: IntercambioIa;
}
