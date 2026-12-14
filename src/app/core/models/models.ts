/** Modelos del dominio del foro que usa el FrontEnd (se arman a partir de las respuestas de los microservicios). */

export type Rol = 'USUARIO' | 'MODERADOR' | 'ADMIN';
export type EstadoPublicacion = 'ACTIVO' | 'BANEADO';
export type TipoContenido = 'TEMA' | 'COMENTARIO';
export type TipoAccion = 'BANEAR' | 'DESBANEAR';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  fechaRegistro: string;
  fechaNacimiento: string;
  bio: string;
  color: string;
}

/** Datos públicos de quien publica un tema o comentario. */
export interface Autor {
  id: number;
  nombre: string;
  color: string;
  rol?: Rol;
  bio?: string;
  fechaRegistro?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
}

export interface Tema {
  id: number;
  titulo: string;
  contenido: string;
  fechaCreacion: string;
  estado: EstadoPublicacion;
  motivoBaneo?: string;
  usuarioId: number;
  categoriaId: number;
  /** Nombre de la categoría tal como lo envía el backend. */
  categoriaNombre: string;
  vistas: number;
  /** Ids de los usuarios que marcaron "me gusta". */
  likes: number[];
  totalComentarios: number;
  autor: Autor;
}

export interface Comentario {
  id: number;
  contenido: string;
  fecha: string;
  estado: EstadoPublicacion;
  motivoBaneo?: string;
  temaId: number;
  usuarioId: number;
  autor: Autor;
  /** Título del tema (solo en el panel de moderación). */
  temaTitulo?: string;
}

export interface AccionModeracion {
  id: number;
  tipoContenido: TipoContenido;
  contenidoId: number;
  accion: TipoAccion;
  motivo?: string;
  moderadorId: number | null;
  moderadorNombre: string;
  fecha: string;
}

export interface ResumenModeracion {
  temasActivos: number;
  temasBaneados: number;
  comentariosActivos: number;
  comentariosBaneados: number;
  totalBaneos: number;
  totalDesbaneos: number;
  acciones7dias: number;
}

export interface Estadisticas {
  temas: number;
  comentarios: number;
  usuarios: number;
}

/** Tema listo para mostrar (con su categoría completa: icono y color). */
export interface TemaVista extends Tema {
  categoria?: Categoria;
}

export interface ComentarioVista extends Comentario {
  tema?: { id: number; titulo: string };
}

export interface AccionVista extends AccionModeracion {
  moderador?: { nombre: string };
  descripcionContenido: string;
}

export const ROLES: { valor: Rol; etiqueta: string; icono: string }[] = [
  { valor: 'USUARIO', etiqueta: 'Usuario', icono: 'bi-person' },
  { valor: 'MODERADOR', etiqueta: 'Moderador', icono: 'bi-shield-check' },
  { valor: 'ADMIN', etiqueta: 'Administrador', icono: 'bi-stars' },
];

/** Paleta usada cuando el backend no envía un color. */
export const COLORES = ['#5B4BDB', '#FF7A59', '#22C3A6', '#E84A8A', '#F5A524', '#3A8DFF'];

/** Color estable a partir de un id (mismo usuario = mismo color). */
export function colorPorId(id: number | null | undefined): string {
  return COLORES[Math.abs(id ?? 0) % COLORES.length];
}
