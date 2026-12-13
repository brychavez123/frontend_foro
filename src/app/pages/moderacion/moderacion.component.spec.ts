import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ModeracionComponent } from './moderacion.component';
import { ADMIN, MODERADOR, authFalso, facadeFalsa, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('ModeracionComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;

  function crear(usuario = MODERADOR) {
    facade = facadeFalsa(usuario);
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ForoFacade, useValue: facade },
        { provide: AuthService, useValue: authFalso(usuario) },
        { provide: NotificacionService, useValue: notificaciones },
      ],
    });
    const fixture = TestBed.createComponent(ModeracionComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('carga el panel desde ms-moderacion y muestra los indicadores', () => {
    const fixture = crear();
    expect(facade.cargarModeracion).toHaveBeenCalled();
    expect(fixture.componentInstance.resumen().temasActivos).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
  });

  it('indicadores en cero mientras no responde el servidor', () => {
    const fixture = crear();
    facade.resumenModeracion$.next(null);
    expect(fixture.componentInstance.resumen().temasBaneados).toBe(0);
  });

  it('filtra temas y comentarios por estado y texto', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.filtroEstado.set('BANEADO');
    expect(c.temasFiltrados().map((t) => t.id)).toEqual([12]);
    c.filtroEstado.set('TODOS');
    c.filtroTexto.set('sofía');
    expect(c.temasFiltrados().length).toBe(2);
    c.filtroTexto.set('nada que coincida');
    expect(c.temasFiltrados().length).toBe(0);

    c.cambiarPestana('comentarios');
    fixture.detectChanges();
    expect(c.filtroTexto()).toBe('');
    c.filtroEstado.set('ACTIVO');
    expect(c.comentariosFiltrados().map((x) => x.id)).toEqual([100]);
    expect(fixture.nativeElement.textContent).toContain('Switches marrones');
  });

  it('historial con filtro por tipo y texto', () => {
    const fixture = crear(ADMIN);
    const c = fixture.componentInstance;
    c.cambiarPestana('historial');
    fixture.detectChanges();
    expect(c.historialFiltrado().length).toBe(2);
    c.filtroTipo.set('COMENTARIO');
    expect(c.historialFiltrado().map((a) => a.id)).toEqual([51]);
    c.filtroTipo.set('TODOS');
    c.filtroTexto.set('spam');
    expect(c.historialFiltrado().map((a) => a.id)).toEqual([50]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Eliminar registro');
  });

  it('banear y desbanear llaman a ms-moderacion', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.banear('Spam');
    expect(facade.moderar).not.toHaveBeenCalled();
    c.aBanear.set({ tipo: 'TEMA', id: 10, texto: 'Tema' });
    fixture.detectChanges();
    c.banear('Spam o publicidad');
    expect(facade.moderar).toHaveBeenCalledWith('TEMA', 10, 'BANEAR', 'Spam o publicidad');
    expect(c.aBanear()).toBeNull();
    c.aBanear.set({ tipo: 'COMENTARIO', id: 100, texto: 'x' });
    c.banear('Lenguaje ofensivo');
    expect(notificaciones.aviso).toHaveBeenCalledWith('Comentario #100 baneado.', 'Acción registrada');

    c.desbanear('TEMA', 12);
    c.desbanear('COMENTARIO', 101);
    expect(notificaciones.exito).toHaveBeenCalledWith('Comentario #101 restaurado.', 'Acción registrada');
  });

  it('errores al moderar', () => {
    const fixture = crear();
    facade.moderar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Ya está baneado' } })));
    fixture.componentInstance.aBanear.set({ tipo: 'TEMA', id: 10, texto: 'Tema' });
    fixture.componentInstance.banear('Spam');
    fixture.componentInstance.desbanear('TEMA', 10);
    expect(notificaciones.error).toHaveBeenCalledWith('Ya está baneado');
    expect(notificaciones.error).toHaveBeenCalledTimes(2);
  });

  it('eliminar un registro del historial (ADMIN)', () => {
    const fixture = crear(ADMIN);
    fixture.componentInstance.aEliminarRegistro.set(50);
    fixture.componentInstance.eliminarRegistro();
    expect(facade.eliminarRegistroModeracion).toHaveBeenCalledWith(50);
    expect(notificaciones.exito).toHaveBeenCalled();
    facade.eliminarRegistroModeracion.and.returnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    fixture.componentInstance.aEliminarRegistro.set(51);
    fixture.componentInstance.eliminarRegistro();
    expect(notificaciones.error).toHaveBeenCalled();
  });
});
