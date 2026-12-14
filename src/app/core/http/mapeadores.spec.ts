import { colorPorId } from '../models/models';
import {
  aAccion,
  aCategoria,
  aComentario,
  aComentarioModerado,
  aEstadisticas,
  aResumen,
  aTema,
  aTemaModerado,
  aUsuario,
} from './mapeadores';
import { comentarioDto, contenidoDto, temaDto, usuarioDto } from '../../../testing/datos-prueba';

describe('mapeadores (DTO -> modelo)', () => {
  it('aUsuario copia los datos y normaliza el rol', () => {
    const u = aUsuario(usuarioDto({ rol: 'admin' }));
    expect(u).toEqual(jasmine.objectContaining({ id: 3, email: 'sofia@foro.cl', rol: 'ADMIN', bio: 'Programadora full stack' }));
  });

  it('aUsuario completa valores por defecto cuando faltan', () => {
    const u = aUsuario(usuarioDto({ rol: 'DESCONOCIDO', fechaNacimiento: null, bio: null, color: null }));
    expect(u.rol).toBe('USUARIO');
    expect(u.fechaNacimiento).toBe('');
    expect(u.bio).toBe('');
    expect(u.color).toBe(colorPorId(3));
  });

  it('aCategoria usa icono y color por defecto', () => {
    expect(aCategoria({ id: 2, nombre: 'Música' })).toEqual({
      id: 2, nombre: 'Música', descripcion: '', icono: 'bi-chat-dots', color: colorPorId(2),
    });
    expect(aCategoria({ id: 1, nombre: 'Tec', descripcion: 'd', icono: 'bi-cpu', color: '#000000' }).icono).toBe('bi-cpu');
  });

  it('aTema arma el autor y los contadores', () => {
    const t = aTema(temaDto());
    expect(t.usuarioId).toBe(3);
    expect(t.categoriaNombre).toBe('Tecnología');
    expect(t.autor).toEqual({ id: 3, nombre: 'Sofía Rojas', color: '#E84A8A', bio: 'Bio', fechaRegistro: '2025-01-10' });
    expect(t.likes).toEqual([4]);
  });

  it('aTema tolera campos opcionales ausentes', () => {
    const t = aTema(temaDto({ vistas: undefined, likes: undefined, autorColor: null, autorBio: null, autorFechaRegistro: null, motivoBaneo: null, totalComentarios: undefined as unknown as number }));
    expect(t.vistas).toBe(0);
    expect(t.likes).toEqual([]);
    expect(t.totalComentarios).toBe(0);
    expect(t.motivoBaneo).toBeUndefined();
    expect(t.autor.color).toBe(colorPorId(3));
    expect(t.autor.bio).toBe('');
    expect(t.autor.fechaRegistro).toBeUndefined();
  });

  it('aComentario incluye el rol del autor', () => {
    const c = aComentario(comentarioDto({ autorRol: 'MODERADOR', motivoBaneo: 'x' }));
    expect(c.autor.rol).toBe('MODERADOR');
    expect(c.motivoBaneo).toBe('x');
    const sinColor = aComentario(comentarioDto({ autorColor: null, autorRol: null }));
    expect(sinColor.autor.color).toBe(colorPorId(4));
    expect(sinColor.autor.rol).toBeUndefined();
  });

  it('aTemaModerado y aComentarioModerado convierten la vista de ms-moderacion', () => {
    const t = aTemaModerado(contenidoDto({ estado: 'BANEADO', motivoBaneo: 'Spam' }));
    expect(t).toEqual(jasmine.objectContaining({ id: 10, estado: 'BANEADO', motivoBaneo: 'Spam', categoriaNombre: 'Tecnología' }));
    const vacio = aTemaModerado(contenidoDto({ titulo: null, categoria: null, autorId: null, autor: null, motivoBaneo: null }));
    expect(vacio.titulo).toBe('');
    expect(vacio.autor.nombre).toBe('Usuario eliminado');

    const c = aComentarioModerado(contenidoDto({ tipo: 'COMENTARIO', id: 5, temaId: 10 }));
    expect(c).toEqual(jasmine.objectContaining({ id: 5, temaId: 10, temaTitulo: '¿Qué teclado mecánico recomiendan?' }));
    const cVacio = aComentarioModerado(contenidoDto({ temaId: null, titulo: null, autorId: null, autor: null, motivoBaneo: 'm' }));
    expect(cVacio.temaId).toBe(0);
    expect(cVacio.temaTitulo).toBe('');
    expect(cVacio.autor.nombre).toBe('Usuario eliminado');
  });

  it('aAccion, aResumen y aEstadisticas', () => {
    expect(aAccion({ id: 1, tipoContenido: 'TEMA', contenidoId: 2, accion: 'BANEAR', fecha: 'f', moderador: 'Camila', moderadorId: 2, motivo: 'm' }))
      .toEqual({ id: 1, tipoContenido: 'TEMA', contenidoId: 2, accion: 'BANEAR', motivo: 'm', moderadorId: 2, moderadorNombre: 'Camila', fecha: 'f' });
    const sinModerador = aAccion({ id: 1, tipoContenido: 'TEMA', contenidoId: 2, accion: 'DESBANEAR', fecha: 'f', moderador: 'Usuario eliminado' });
    expect(sinModerador.moderadorId).toBeNull();
    expect(sinModerador.motivo).toBeUndefined();

    expect(aResumen({ temasActivos: 1, temasBaneados: 2, comentariosActivos: 3, comentariosBaneados: 4, totalBaneos: 5, totalDesbaneos: 6, accionesUltimos7Dias: 7 }).acciones7dias).toBe(7);
    expect(aEstadisticas({ temas: 1, comentarios: 2, usuarios: 3 })).toEqual({ temas: 1, comentarios: 2, usuarios: 3 });
  });
});
