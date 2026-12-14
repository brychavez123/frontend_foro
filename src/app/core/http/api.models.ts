/** Contratos JSON (DTO) que devuelven los microservicios. */

export interface UsuarioDto {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  fechaRegistro: string;
  fechaNacimiento?: string | null;
  bio?: string | null;
  color?: string | null;
}

export interface LoginResponseDto {
  mensaje: string;
  usuario: UsuarioDto;
}

export interface MensajeDto {
  mensaje: string;
}

export interface RecuperarResponseDto {
  mensaje: string;
  codigo: string;
  minutosValidez: number;
}

export interface DisponibilidadDto {
  email: string;
  disponible: boolean;
}

export interface CategoriaDto {
  id: number;
  nombre: string;
  descripcion?: string | null;
  icono?: string | null;
  color?: string | null;
}

export interface TemaDto {
  id: number;
  titulo: string;
  contenido: string;
  fechaCreacion: string;
  estado: 'ACTIVO' | 'BANEADO';
  motivoBaneo?: string | null;
  categoriaId: number;
  categoria: string;
  autorId: number;
  autor: string;
  totalComentarios: number;
  vistas?: number;
  likes?: number[];
  autorColor?: string | null;
  autorBio?: string | null;
  autorFechaRegistro?: string | null;
}

export interface ComentarioDto {
  id: number;
  contenido: string;
  fecha: string;
  estado: 'ACTIVO' | 'BANEADO';
  motivoBaneo?: string | null;
  temaId: number;
  autorId: number;
  autor: string;
  autorColor?: string | null;
  autorRol?: string | null;
}

export interface EstadisticasDto {
  temas: number;
  comentarios: number;
  usuarios: number;
}

export interface ContenidoModeradoDto {
  tipo: 'TEMA' | 'COMENTARIO';
  id: number;
  titulo?: string | null;
  contenido: string;
  fecha: string;
  estado: 'ACTIVO' | 'BANEADO';
  motivoBaneo?: string | null;
  temaId?: number | null;
  categoria?: string | null;
  autorId?: number | null;
  autor?: string | null;
}

export interface AccionModeracionDto {
  id: number;
  tipoContenido: 'TEMA' | 'COMENTARIO';
  contenidoId: number;
  accion: 'BANEAR' | 'DESBANEAR';
  motivo?: string | null;
  fecha: string;
  moderadorId?: number | null;
  moderador: string;
}

export interface ResumenModeracionDto {
  temasActivos: number;
  temasBaneados: number;
  comentariosActivos: number;
  comentariosBaneados: number;
  totalBaneos: number;
  totalDesbaneos: number;
  accionesUltimos7Dias: number;
}

export interface ErrorDto {
  status?: number;
  error?: string;
  mensaje?: string;
  detalles?: Record<string, string>;
}
