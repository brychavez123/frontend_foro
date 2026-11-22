/** Modelos del dominio del foro (espejo de las entidades de los microservicios). */

export type Rol = 'USUARIO' | 'MODERADOR' | 'ADMIN';
export type EstadoPublicacion = 'ACTIVO' | 'BANEADO';
export type TipoContenido = 'TEMA' | 'COMENTARIO';
export type TipoAccion = 'BANEAR' | 'DESBANEAR';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  /** Solo para la demo: los datos viven en arreglos del navegador. */
  password: string;
  rol: Rol;
  fechaRegistro: string;
  fechaNacimiento: string;
  bio: string;
  color: string;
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
  vistas: number;
  /** Ids de los usuarios que marcaron "me gusta". */
  likes: number[];
}

export interface Comentario {
  id: number;
  contenido: string;
  fecha: string;
  estado: EstadoPublicacion;
  motivoBaneo?: string;
  temaId: number;
  usuarioId: number;
}

export interface AccionModeracion {
  id: number;
  tipoContenido: TipoContenido;
  contenidoId: number;
  accion: TipoAccion;
  motivo?: string;
  moderadorId: number;
  fecha: string;
}

/** Tema listo para mostrar (con autor, categoría y cantidad de comentarios). */
export interface TemaVista extends Tema {
  autor?: Usuario;
  categoria?: Categoria;
  totalComentarios: number;
}

export interface ComentarioVista extends Comentario {
  autor?: Usuario;
  tema?: Tema;
}

export interface AccionVista extends AccionModeracion {
  moderador?: Usuario;
  descripcionContenido: string;
}

export const ROLES: { valor: Rol; etiqueta: string; icono: string }[] = [
  { valor: 'USUARIO', etiqueta: 'Usuario', icono: 'bi-person' },
  { valor: 'MODERADOR', etiqueta: 'Moderador', icono: 'bi-shield-check' },
  { valor: 'ADMIN', etiqueta: 'Administrador', icono: 'bi-stars' },
];
