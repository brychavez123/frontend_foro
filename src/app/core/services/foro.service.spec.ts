import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ForoService } from './foro.service';
import { API, comentarioDto, temaDto } from '../../../testing/datos-prueba';

describe('ForoService (ms-foro)', () => {
  let servicio: ForoService;
  let control: HttpTestingController;
  const api = API.foro;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(ForoService);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  function cargarTemas(): void {
    servicio.cargarTemas().subscribe();
    control.expectOne(`${api}/temas`).flush([temaDto(), temaDto({ id: 11, titulo: 'Otro' })]);
  }

  it('CRUD de categorías', () => {
    servicio.cargarCategorias().subscribe();
    control.expectOne(`${api}/categorias`).flush([{ id: 1, nombre: 'Tecnología', descripcion: 'd', icono: 'bi-cpu', color: '#000000' }]);
    expect(servicio.categorias.valor.length).toBe(1);

    const datos = { nombre: 'Música', descripcion: 'Bandas y conciertos', icono: 'bi-music', color: '#E84A8A' };
    servicio.crearCategoria(datos).subscribe();
    const alta = control.expectOne(`${api}/categorias`);
    expect(alta.request.method).toBe('POST');
    alta.flush({ id: 2, ...datos });
    expect(servicio.categorias.valor.length).toBe(2);

    servicio.actualizarCategoria(2, { ...datos, nombre: 'Música y Arte' }).subscribe();
    control.expectOne(`${api}/categorias/2`).flush({ id: 2, ...datos, nombre: 'Música y Arte' });
    expect(servicio.categorias.buscar(2)?.nombre).toBe('Música y Arte');

    expect(servicio.nombreCategoriaDisponible(' tecnología ')).toBeFalse();
    expect(servicio.nombreCategoriaDisponible('Tecnología', 1)).toBeTrue();
    expect(servicio.nombreCategoriaDisponible('Nueva')).toBeTrue();

    servicio.eliminarCategoria(2).subscribe();
    control.expectOne(`${api}/categorias/2`).flush({ mensaje: 'ok' });
    expect(servicio.categorias.buscar(2)).toBeUndefined();
  });

  it('cargar temas, un tema y buscar', () => {
    cargarTemas();
    expect(servicio.temas.valor.length).toBe(2);

    servicio.cargarTema(12).subscribe();
    control.expectOne(`${api}/temas/12`).flush(temaDto({ id: 12, estado: 'BANEADO' }));
    expect(servicio.temas.buscar(12)?.estado).toBe('BANEADO');

    let total = 0;
    servicio.buscar(' teclado ').subscribe((r) => (total = r.length));
    const req = control.expectOne((r) => r.url === `${api}/temas/buscar`);
    expect(req.request.params.get('q')).toBe('teclado');
    req.flush([temaDto()]);
    expect(total).toBe(1);
  });

  it('crear, editar y eliminar temas', () => {
    servicio.crearTema({ titulo: ' Nuevo tema ', contenido: ' contenido largo ', categoriaId: '2' as unknown as number }).subscribe();
    const alta = control.expectOne(`${api}/temas`);
    expect(alta.request.body).toEqual({ titulo: 'Nuevo tema', contenido: 'contenido largo', categoriaId: 2 });
    alta.flush(temaDto({ id: 20 }));
    expect(servicio.temas.buscar(20)).toBeDefined();

    servicio.actualizarTema(20, { titulo: 'Editado', contenido: 'c', categoriaId: 1 }).subscribe();
    control.expectOne(`${api}/temas/20`).flush(temaDto({ id: 20, titulo: 'Editado' }));
    expect(servicio.temas.buscar(20)?.titulo).toBe('Editado');

    servicio.comentarios.guardar({ ...servicio.temas.buscar(20)!, id: 1, temaId: 20, fecha: '', autor: { id: 1, nombre: 'x', color: '#000' } } as never);
    servicio.eliminarTema(20).subscribe();
    control.expectOne(`${api}/temas/20`).flush({ mensaje: 'ok' });
    expect(servicio.temas.buscar(20)).toBeUndefined();
    expect(servicio.comentarios.valor.length).toBe(0);
  });

  it('vistas, me gusta y estadísticas', () => {
    servicio.registrarVista(10).subscribe();
    const vista = control.expectOne(`${api}/temas/10/vistas`);
    expect(vista.request.method).toBe('POST');
    vista.flush(temaDto({ vistas: 6 }));
    expect(servicio.temas.buscar(10)?.vistas).toBe(6);

    servicio.alternarLike(10).subscribe();
    const like = control.expectOne(`${api}/temas/10/like`);
    expect(like.request.method).toBe('PUT');
    like.flush(temaDto({ likes: [3, 4] }));
    expect(servicio.temas.buscar(10)?.likes).toEqual([3, 4]);

    let usuarios = 0;
    servicio.estadisticas().subscribe((e) => (usuarios = e.usuarios));
    control.expectOne(`${api}/estadisticas`).flush({ temas: 1, comentarios: 2, usuarios: 5 });
    expect(usuarios).toBe(5);
  });

  it('comentarios: cargar, crear, editar y eliminar actualizan el contador del tema', () => {
    cargarTemas();
    servicio.cargarComentarios(10).subscribe();
    control.expectOne(`${api}/temas/10/comentarios`).flush([comentarioDto()]);
    expect(servicio.comentarios.valor.length).toBe(1);

    servicio.comentar(10, ' Buen aporte ').subscribe();
    const alta = control.expectOne(`${api}/temas/10/comentarios`);
    expect(alta.request.body).toEqual({ contenido: 'Buen aporte' });
    alta.flush(comentarioDto({ id: 101, contenido: 'Buen aporte' }));
    expect(servicio.temas.buscar(10)?.totalComentarios).toBe(2);

    servicio.actualizarComentario(101, ' Editado ').subscribe();
    const edicion = control.expectOne(`${api}/comentarios/101`);
    expect(edicion.request.body).toEqual({ contenido: 'Editado' });
    edicion.flush(comentarioDto({ id: 101, contenido: 'Editado' }));
    expect(servicio.comentarios.buscar(101)?.contenido).toBe('Editado');

    servicio.eliminarComentario(101).subscribe();
    control.expectOne(`${api}/comentarios/101`).flush({ mensaje: 'ok' });
    expect(servicio.temas.buscar(10)?.totalComentarios).toBe(1);

    servicio.comentar(99, 'tema sin cargar').subscribe();
    control.expectOne(`${api}/temas/99/comentarios`).flush(comentarioDto({ id: 300, temaId: 99 }));
    servicio.marcarEstado('COMENTARIO', 300, 'BANEADO', 'Spam');
    servicio.eliminarComentario(300).subscribe();
    control.expectOne(`${api}/comentarios/300`).flush({ mensaje: 'ok' });
    expect(servicio.temas.buscar(99)).toBeUndefined();
  });

  it('marcarEstado refleja baneos de ms-moderacion', () => {
    cargarTemas();
    servicio.marcarEstado('TEMA', 10, 'BANEADO', 'Spam');
    expect(servicio.temas.buscar(10)).toEqual(jasmine.objectContaining({ estado: 'BANEADO', motivoBaneo: 'Spam' }));
    servicio.marcarEstado('TEMA', 10, 'ACTIVO', 'ignorado');
    expect(servicio.temas.buscar(10)?.motivoBaneo).toBeUndefined();
  });
});
