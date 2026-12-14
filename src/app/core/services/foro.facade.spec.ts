import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth.service';
import { ForoFacade } from './foro.facade';
import { ForoService } from './foro.service';
import { ModeracionService } from './moderacion.service';
import { NotificacionService } from './notificacion.service';
import { UsuarioService } from './usuario.service';
import { API, CATEGORIAS, SOFIA, authFalso, comentarioDto, contenidoDto, notificacionesFalsas, tema, temaDto, usuarioDto } from '../../../testing/datos-prueba';

describe('ForoFacade (patrón Facade)', () => {
  let facade: ForoFacade;
  let control: HttpTestingController;
  let foro: ForoService;
  let moderacion: ModeracionService;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  const api = API.foro;
  const mod = `${API.moderacion}/moderacion`;

  const categoriasDto = CATEGORIAS.map((c) => ({ ...c }));

  function responderRefresco(temas = [temaDto(), temaDto({ id: 11, titulo: 'Indies', categoriaId: 2, categoria: 'Videojuegos', likes: [], vistas: 50, totalComentarios: 3, fechaCreacion: '2026-12-05T00:00:00', autorId: 4, autor: 'Diego' })]): void {
    control.expectOne(`${api}/categorias`).flush(categoriasDto);
    control.expectOne(`${api}/temas`).flush(temas);
    control.expectOne(`${api}/estadisticas`).flush({ temas: 2, comentarios: 4, usuarios: 5 });
  }

  function responderModeracion(): void {
    control.expectOne(`${mod}/resumen`).flush({ temasActivos: 1, temasBaneados: 1, comentariosActivos: 1, comentariosBaneados: 0, totalBaneos: 1, totalDesbaneos: 0, accionesUltimos7Dias: 1 });
    control.expectOne(`${mod}/temas`).flush([contenidoDto(), contenidoDto({ id: 12, categoria: 'Inexistente', estado: 'BANEADO' })]);
    control.expectOne(`${mod}/comentarios`).flush([contenidoDto({ tipo: 'COMENTARIO', id: 100, temaId: 10 })]);
    control.expectOne(`${mod}/historial`).flush([
      { id: 1, tipoContenido: 'TEMA', contenidoId: 12, accion: 'BANEAR', fecha: '2026-12-01T00:00:00', moderadorId: 2, moderador: 'Camila' },
      { id: 2, tipoContenido: 'COMENTARIO', contenidoId: 100, accion: 'BANEAR', fecha: '2026-12-02T00:00:00', moderadorId: null, moderador: 'Usuario eliminado' },
      { id: 3, tipoContenido: 'TEMA', contenidoId: 999, accion: 'DESBANEAR', fecha: '2026-12-03T00:00:00', moderadorId: 2, moderador: 'Camila' },
    ]);
  }

  beforeEach(() => {
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authFalso(SOFIA) },
        { provide: NotificacionService, useValue: notificaciones },
      ],
    });
    facade = TestBed.inject(ForoFacade);
    control = TestBed.inject(HttpTestingController);
    foro = TestBed.inject(ForoService);
    moderacion = TestBed.inject(ModeracionService);
  });

  afterEach(() => control.verify());

  it('inicializar carga categorías, temas y estadísticas desde ms-foro', async () => {
    facade.inicializar();
    responderRefresco();
    const temas = await firstValueFrom(facade.temas$);
    expect(temas.map((t) => t.id)).toEqual([11, 10]);
    expect(temas[0].categoria?.icono).toBe('bi-controller');
    expect((await firstValueFrom(facade.estadisticas$))?.usuarios).toBe(5);
    expect(facade.usuarioActual?.id).toBe(3);
  });

  it('avisa si ms-foro no responde', () => {
    facade.refrescar();
    control.expectOne(`${api}/categorias`).flush(null, { status: 0, statusText: 'Unknown' });
    control.match(() => true);
    expect(notificaciones.error).toHaveBeenCalled();
  });

  it('derivados: activos, conteo por categoría, autores destacados', async () => {
    facade.refrescar();
    responderRefresco([temaDto(), temaDto({ id: 11, estado: 'BANEADO' }), temaDto({ id: 12, autorId: 4, autor: 'Diego', categoriaId: 99, categoria: 'Sin cargar' })]);
    expect((await firstValueFrom(facade.temasActivos$)).length).toBe(2);
    const conteo = await firstValueFrom(facade.categoriasConConteo$);
    expect(conteo.find((c) => c.id === 1)?.totalTemas).toBe(1);
    const autores = await firstValueFrom(facade.autoresDestacados$);
    expect(autores.map((a) => a.id)).toEqual([3, 4]);
    const sinCategoria = (await firstValueFrom(facade.temas$)).find((t) => t.id === 12);
    expect(sinCategoria?.categoria?.nombre).toBe('Sin cargar');
  });

  it('consultas por id, categoría y usuario', async () => {
    facade.refrescar();
    responderRefresco();
    let vistas = 0;
    facade.tema$(10).subscribe((t) => (vistas = t?.vistas ?? -1));
    control.expectOne(`${api}/temas/10`).flush(temaDto({ vistas: 9 }));
    expect(vistas).toBe(9);

    let ids: number[] = [];
    facade.comentariosDeTema$(10).subscribe((lista) => (ids = lista.map((c) => c.id)));
    control.expectOne(`${api}/temas/10/comentarios`).flush([comentarioDto({ id: 2, fecha: '2026-12-09' }), comentarioDto({ id: 1, fecha: '2026-12-01' })]);
    expect(ids).toEqual([1, 2]);

    expect((await firstValueFrom(facade.temasDeCategoria$(2))).map((t) => t.id)).toEqual([11]);
    expect((await firstValueFrom(facade.temasDeUsuario$(3))).map((t) => t.id)).toEqual([10]);
    expect((await firstValueFrom(facade.categoria$(1)))?.nombre).toBe('Tecnología');
  });

  it('tema$ y comentariosDeTema$ toleran errores del servidor', async () => {
    const tema$ = firstValueFrom(facade.tema$(404));
    control.expectOne(`${api}/temas/404`).flush({ mensaje: 'No existe' }, { status: 404, statusText: 'Not Found' });
    expect(await tema$).toBeUndefined();
    const comentarios$ = firstValueFrom(facade.comentariosDeTema$(404));
    control.expectOne(`${api}/temas/404/comentarios`).flush(null, { status: 404, statusText: 'Not Found' });
    expect(await comentarios$).toEqual([]);
  });

  it('buscarEnServidor$ usa el endpoint de búsqueda y sin texto devuelve los activos', async () => {
    facade.refrescar();
    responderRefresco();
    const resultado = firstValueFrom(facade.buscarEnServidor$('teclado'));
    control.expectOne((r) => r.url === `${api}/temas/buscar`).flush([temaDto()]);
    expect((await resultado)[0].categoria?.nombre).toBe('Tecnología');
    expect((await firstValueFrom(facade.buscarEnServidor$('  '))).length).toBe(2);
  });

  it('buscar y ordenar en el navegador', () => {
    const lista = [
      tema({ id: 1, titulo: 'Programación en Angular', likes: [1], vistas: 1, totalComentarios: 5, fechaCreacion: '2026-01-01' }),
      tema({ id: 2, titulo: 'Música', contenido: 'Guitarra', likes: [1, 2], vistas: 3, totalComentarios: 1, fechaCreacion: '2026-02-01' }),
      tema({ id: 3, titulo: 'Otro', likes: [1, 2], vistas: 9, totalComentarios: 0, fechaCreacion: '2026-03-01', categoria: undefined }),
    ];
    expect(facade.buscar(lista, 'PROGRAMACION').map((t) => t.id)).toEqual([1]);
    expect(facade.buscar(lista, '').map((t) => t.id)).toEqual([3, 2, 1]);
    expect(facade.buscar(lista, 'tecnologia').length).toBe(2);
    expect(facade.ordenar(lista, 'populares').map((t) => t.id)).toEqual([3, 2, 1]);
    expect(facade.ordenar(lista, 'comentados').map((t) => t.id)).toEqual([1, 2, 3]);
    expect(facade.contarPorEstado(lista, 'ACTIVO')).toBe(3);
  });

  it('acciones de usuario sobre temas y comentarios actualizan estadísticas', () => {
    facade.publicarTema('Título del tema', 'Contenido del tema', 1).subscribe();
    control.expectOne(`${api}/temas`).flush(temaDto({ id: 30 }));
    control.expectOne(`${api}/estadisticas`).flush({ temas: 3, comentarios: 4, usuarios: 5 });

    facade.editarTema(30, 'Nuevo título', 'Contenido', 1).subscribe();
    control.expectOne(`${api}/temas/30`).flush(temaDto({ id: 30 }));

    let meGusta: boolean | undefined;
    facade.alternarLike(30).subscribe((v) => (meGusta = v));
    control.expectOne(`${api}/temas/30/like`).flush(temaDto({ id: 30, likes: [3] }));
    expect(meGusta).toBeTrue();

    facade.registrarVista(30);
    control.expectOne(`${api}/temas/30/vistas`).flush(null, { status: 500, statusText: 'Error' });

    facade.comentar(30, 'Hola').subscribe();
    control.expectOne(`${api}/temas/30/comentarios`).flush(comentarioDto({ id: 7, temaId: 30 }));
    control.expectOne(`${api}/estadisticas`).flush(null, { status: 500, statusText: 'Error' });

    facade.editarComentario(7, 'Editado').subscribe();
    control.expectOne(`${api}/comentarios/7`).flush(comentarioDto({ id: 7, temaId: 30 }));

    facade.eliminarComentario(7).subscribe();
    control.expectOne(`${api}/comentarios/7`).flush({ mensaje: 'ok' });
    control.expectOne(`${api}/estadisticas`).flush({ temas: 3, comentarios: 4, usuarios: 5 });

    facade.eliminarTema(30).subscribe();
    control.expectOne(`${api}/temas/30`).flush({ mensaje: 'ok' });
    control.expectOne(`${api}/estadisticas`).flush({ temas: 2, comentarios: 4, usuarios: 5 });
  });

  it('panel de moderación: temas, comentarios e historial', async () => {
    facade.refrescar();
    responderRefresco();
    facade.cargarModeracion();
    responderModeracion();

    const temas = await firstValueFrom(facade.temasModeracion$);
    expect(temas[0].categoria?.icono).toBe('bi-cpu');
    expect(temas[1].categoria?.nombre).toBe('Inexistente');
    const comentarios = await firstValueFrom(facade.comentariosModeracion$);
    expect(comentarios[0].tema?.id).toBe(10);
    const historial = await firstValueFrom(facade.historial$);
    expect(historial.map((a) => a.id)).toEqual([3, 2, 1]);
    expect(historial[0].descripcionContenido).toBe('(contenido eliminado)');
    expect(historial[1].moderador).toBeUndefined();
    expect(historial[1].descripcionContenido).toBe('Busco un teclado silencioso');
    expect((await firstValueFrom(facade.resumenModeracion$))?.temasBaneados).toBe(1);
  });

  it('avisa si ms-moderacion no responde', () => {
    facade.cargarModeracion();
    const [primera] = control.match(() => true);
    primera.flush(null, { status: 0, statusText: 'Unknown' });
    expect(notificaciones.error).toHaveBeenCalledWith(jasmine.any(String), 'Sin conexión con ms-moderacion');
  });

  it('moderar un comentario recarga sus comentarios y los temas', () => {
    foro.comentarios.guardar({ id: 100, temaId: 10 } as never);
    facade.moderar('COMENTARIO', 100, 'BANEAR', 'Lenguaje ofensivo').subscribe();
    control.expectOne(`${mod}/comentarios/100/banear`).flush(contenidoDto({ tipo: 'COMENTARIO', id: 100, estado: 'BANEADO', motivoBaneo: 'Lenguaje ofensivo' }));
    responderModeracion();
    control.expectOne(`${api}/temas/10/comentarios`).flush([comentarioDto({ id: 100, estado: 'BANEADO', motivoBaneo: 'Lenguaje ofensivo' })]);
    responderRefresco();
    expect(foro.comentarios.buscar(100)?.estado).toBe('BANEADO');
  });

  it('moderar un tema solo refresca los temas', () => {
    facade.moderar('TEMA', 10, 'DESBANEAR').subscribe();
    control.expectOne(`${mod}/temas/10/desbanear`).flush(contenidoDto());
    responderModeracion();
    responderRefresco();
    expect(foro.temas.buscar(10)?.estado).toBe('ACTIVO');
  });

  it('eliminar registro del historial', () => {
    spyOn(moderacion, 'eliminarRegistro').and.callThrough();
    facade.eliminarRegistroModeracion(1).subscribe();
    control.expectOne(`${mod}/historial/1`).flush({ mensaje: 'ok' });
    expect(moderacion.eliminarRegistro).toHaveBeenCalledWith(1);
  });

  it('administración de usuarios', async () => {
    facade.cargarUsuarios();
    control.expectOne(`${API.usuarios}/usuarios`).flush([usuarioDto({ id: 1, rol: 'ADMIN' }), usuarioDto()]);
    expect((await firstValueFrom(facade.usuarios$)).length).toBe(2);

    facade.cambiarRol(3, 'MODERADOR').subscribe();
    control.expectOne(`${API.usuarios}/usuarios/3`).flush(usuarioDto({ rol: 'MODERADOR' }));

    facade.eliminarUsuario(3).subscribe();
    control.expectOne(`${API.usuarios}/usuarios/3`).flush({ mensaje: 'ok' });
    responderRefresco();
    expect(TestBed.inject(UsuarioService).lista.length).toBe(1);
  });

  it('avisa si ms-usuarios no responde', () => {
    facade.cargarUsuarios();
    control.expectOne(`${API.usuarios}/usuarios`).flush(null, { status: 403, statusText: 'Forbidden' });
    expect(notificaciones.error).toHaveBeenCalledWith(jasmine.any(String), 'Sin conexión con ms-usuarios');
  });

  it('administración de categorías', () => {
    const datos = { nombre: 'Música', descripcion: 'Bandas y conciertos', icono: 'bi-music', color: '#E84A8A' };
    facade.crearCategoria(datos).subscribe();
    control.expectOne(`${api}/categorias`).flush({ id: 5, ...datos });
    facade.actualizarCategoria(5, datos).subscribe();
    control.expectOne(`${api}/categorias/5`).flush({ id: 5, ...datos });
    expect(facade.nombreCategoriaDisponible('música')).toBeFalse();
    facade.eliminarCategoria(5).subscribe();
    control.expectOne(`${api}/categorias/5`).flush({ mensaje: 'ok' });
    expect(facade.nombreCategoriaDisponible('música')).toBeTrue();
  });
});
