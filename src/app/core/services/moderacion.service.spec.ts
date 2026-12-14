import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ForoService } from './foro.service';
import { ModeracionService } from './moderacion.service';
import { API, contenidoDto } from '../../../testing/datos-prueba';

describe('ModeracionService (ms-moderacion)', () => {
  let servicio: ModeracionService;
  let control: HttpTestingController;
  let foro: jasmine.SpyObj<ForoService>;
  const base = `${API.moderacion}/moderacion`;

  beforeEach(() => {
    foro = jasmine.createSpyObj('ForoService', ['marcarEstado']);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: ForoService, useValue: foro }],
    });
    servicio = TestBed.inject(ModeracionService);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  function responderCarga(): void {
    control.expectOne(`${base}/resumen`).flush({
      temasActivos: 4, temasBaneados: 1, comentariosActivos: 6, comentariosBaneados: 1, totalBaneos: 2, totalDesbaneos: 0, accionesUltimos7Dias: 2,
    });
    control.expectOne(`${base}/temas`).flush([contenidoDto(), contenidoDto({ id: 11, estado: 'BANEADO' })]);
    control.expectOne(`${base}/comentarios`).flush([contenidoDto({ tipo: 'COMENTARIO', id: 100, temaId: 10 })]);
    control.expectOne(`${base}/historial`).flush([
      { id: 1, tipoContenido: 'TEMA', contenidoId: 11, accion: 'BANEAR', motivo: 'Spam', fecha: '2026-12-01T00:00:00', moderadorId: 2, moderador: 'Camila' },
    ]);
  }

  it('cargar trae resumen, temas, comentarios e historial', () => {
    let resumen = 0;
    servicio.resumen$.subscribe((r) => (resumen = r?.acciones7dias ?? -1));
    servicio.cargar().subscribe();
    responderCarga();
    expect(resumen).toBe(2);
    expect(servicio.temas.valor.length).toBe(2);
    expect(servicio.comentarios.valor[0].temaId).toBe(10);
    expect(servicio.acciones.valor[0].moderadorNombre).toBe('Camila');
  });

  it('banear un tema envía el motivo, avisa a ms-foro y recarga el panel', () => {
    servicio.moderar('TEMA', 10, 'BANEAR', ' Spam o publicidad ').subscribe();
    const req = control.expectOne(`${base}/temas/10/banear`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ motivo: 'Spam o publicidad' });
    req.flush(contenidoDto({ estado: 'BANEADO', motivoBaneo: 'Spam o publicidad' }));
    expect(foro.marcarEstado).toHaveBeenCalledWith('TEMA', 10, 'BANEADO', 'Spam o publicidad');
    responderCarga();
  });

  it('desbanear un comentario no exige motivo', () => {
    servicio.moderar('COMENTARIO', 100, 'DESBANEAR').subscribe();
    const req = control.expectOne(`${base}/comentarios/100/desbanear`);
    expect(req.request.body).toEqual({});
    req.flush(contenidoDto({ tipo: 'COMENTARIO', id: 100, estado: 'ACTIVO', motivoBaneo: null }));
    expect(foro.marcarEstado).toHaveBeenCalledWith('COMENTARIO', 100, 'ACTIVO', undefined);
    responderCarga();
  });

  it('eliminarRegistro borra una acción del historial', () => {
    servicio.cargar().subscribe();
    responderCarga();
    servicio.eliminarRegistro(1).subscribe();
    const req = control.expectOne(`${base}/historial/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ mensaje: 'ok' });
    expect(servicio.acciones.valor.length).toBe(0);
  });
});
