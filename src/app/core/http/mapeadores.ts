import {
  AccionModeracion,
  Categoria,
  Comentario,
  Estadisticas,
  ResumenModeracion,
  Rol,
  Tema,
  Usuario,
  colorPorId,
} from '../models/models';
import {
  AccionModeracionDto,
  CategoriaDto,
  ComentarioDto,
  ContenidoModeradoDto,
  EstadisticasDto,
  ResumenModeracionDto,
  TemaDto,
  UsuarioDto,
} from './api.models';

/** Convierte los DTO de los microservicios en los modelos que usan las pantallas. */

const ROLES_VALIDOS: Rol[] = ['USUARIO', 'MODERADOR', 'ADMIN'];

function aRol(valor: string | null | undefined): Rol | undefined {
  const rol = (valor ?? '').toUpperCase() as Rol;
  return ROLES_VALIDOS.includes(rol) ? rol : undefined;
}

export function aUsuario(dto: UsuarioDto): Usuario {
  return {
    id: dto.id,
    nombre: dto.nombre,
    email: dto.email,
    rol: aRol(dto.rol) ?? 'USUARIO',
    fechaRegistro: dto.fechaRegistro,
    fechaNacimiento: dto.fechaNacimiento ?? '',
    bio: dto.bio ?? '',
    color: dto.color || colorPorId(dto.id),
  };
}

export function aCategoria(dto: CategoriaDto): Categoria {
  return {
    id: dto.id,
    nombre: dto.nombre,
    descripcion: dto.descripcion ?? '',
    icono: dto.icono || 'bi-chat-dots',
    color: dto.color || colorPorId(dto.id),
  };
}

export function aTema(dto: TemaDto): Tema {
  return {
    id: dto.id,
    titulo: dto.titulo,
    contenido: dto.contenido,
    fechaCreacion: dto.fechaCreacion,
    estado: dto.estado,
    motivoBaneo: dto.motivoBaneo ?? undefined,
    usuarioId: dto.autorId,
    categoriaId: dto.categoriaId,
    categoriaNombre: dto.categoria,
    vistas: dto.vistas ?? 0,
    likes: dto.likes ?? [],
    totalComentarios: dto.totalComentarios ?? 0,
    autor: {
      id: dto.autorId,
      nombre: dto.autor,
      color: dto.autorColor || colorPorId(dto.autorId),
      bio: dto.autorBio ?? '',
      fechaRegistro: dto.autorFechaRegistro ?? undefined,
    },
  };
}

export function aComentario(dto: ComentarioDto): Comentario {
  return {
    id: dto.id,
    contenido: dto.contenido,
    fecha: dto.fecha,
    estado: dto.estado,
    motivoBaneo: dto.motivoBaneo ?? undefined,
    temaId: dto.temaId,
    usuarioId: dto.autorId,
    autor: { id: dto.autorId, nombre: dto.autor, color: dto.autorColor || colorPorId(dto.autorId), rol: aRol(dto.autorRol) },
  };
}

/** Tema visto desde ms-moderacion (incluye los baneados). */
export function aTemaModerado(dto: ContenidoModeradoDto): Tema {
  const autorId = dto.autorId ?? 0;
  return {
    id: dto.id,
    titulo: dto.titulo ?? '',
    contenido: dto.contenido,
    fechaCreacion: dto.fecha,
    estado: dto.estado,
    motivoBaneo: dto.motivoBaneo ?? undefined,
    usuarioId: autorId,
    categoriaId: 0,
    categoriaNombre: dto.categoria ?? '',
    vistas: 0,
    likes: [],
    totalComentarios: 0,
    autor: { id: autorId, nombre: dto.autor ?? 'Usuario eliminado', color: colorPorId(autorId) },
  };
}

/** Comentario visto desde ms-moderacion (incluye los baneados). */
export function aComentarioModerado(dto: ContenidoModeradoDto): Comentario {
  const autorId = dto.autorId ?? 0;
  return {
    id: dto.id,
    contenido: dto.contenido,
    fecha: dto.fecha,
    estado: dto.estado,
    motivoBaneo: dto.motivoBaneo ?? undefined,
    temaId: dto.temaId ?? 0,
    usuarioId: autorId,
    temaTitulo: dto.titulo ?? '',
    autor: { id: autorId, nombre: dto.autor ?? 'Usuario eliminado', color: colorPorId(autorId) },
  };
}

export function aAccion(dto: AccionModeracionDto): AccionModeracion {
  return {
    id: dto.id,
    tipoContenido: dto.tipoContenido,
    contenidoId: dto.contenidoId,
    accion: dto.accion,
    motivo: dto.motivo ?? undefined,
    moderadorId: dto.moderadorId ?? null,
    moderadorNombre: dto.moderador,
    fecha: dto.fecha,
  };
}

export function aResumen(dto: ResumenModeracionDto): ResumenModeracion {
  return {
    temasActivos: dto.temasActivos,
    temasBaneados: dto.temasBaneados,
    comentariosActivos: dto.comentariosActivos,
    comentariosBaneados: dto.comentariosBaneados,
    totalBaneos: dto.totalBaneos,
    totalDesbaneos: dto.totalDesbaneos,
    acciones7dias: dto.accionesUltimos7Dias,
  };
}

export function aEstadisticas(dto: EstadisticasDto): Estadisticas {
  return { temas: dto.temas, comentarios: dto.comentarios, usuarios: dto.usuarios };
}
