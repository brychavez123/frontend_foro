import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NEVER, of, throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { TemaFormComponent } from './tema-form.component';
import { ADMIN, MODERADOR, SOFIA, authFalso, facadeFalsa, notificacionesFalsas, tema } from '../../../testing/datos-prueba';

describe('TemaFormComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  let router: Router;

  function crear(entradas: { id?: string; categoria?: string } = {}, usuario = SOFIA, ajustar?: () => void) {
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
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    ajustar?.();
    const fixture = TestBed.createComponent(TemaFormComponent);
    if (entradas.id) fixture.componentRef.setInput('id', entradas.id);
    if (entradas.categoria) fixture.componentRef.setInput('categoria', entradas.categoria);
    fixture.detectChanges();
    return fixture;
  }

  function completar(fixture: ReturnType<typeof crear>) {
    fixture.componentInstance.form.setValue({ titulo: 'Un título suficientemente largo', categoriaId: 2, contenido: 'Contenido del tema con más de veinte caracteres.' });
  }

  it('preselecciona la categoría de la URL', () => {
    const fixture = crear({ categoria: '2' });
    expect(fixture.componentInstance.form.value.categoriaId).toBe(2);
    expect(fixture.componentInstance.categoriaSeleccionada?.nombre).toBe('Videojuegos');
    expect(fixture.componentInstance.editando).toBeFalse();
  });

  it('no publica un formulario inválido', () => {
    const fixture = crear();
    fixture.componentInstance.vistaPrevia = true;
    fixture.componentInstance.guardar();
    expect(facade.publicarTema).not.toHaveBeenCalled();
    expect(fixture.componentInstance.vistaPrevia).toBeFalse();
    expect(notificaciones.aviso).toHaveBeenCalled();
  });

  it('publica en ms-foro y abre el tema nuevo', () => {
    const fixture = crear();
    completar(fixture);
    fixture.componentInstance.vistaPrevia = true;
    fixture.detectChanges();
    fixture.componentInstance.guardar();
    expect(facade.publicarTema).toHaveBeenCalledWith('Un título suficientemente largo', 'Contenido del tema con más de veinte caracteres.', 2);
    expect(router.navigate).toHaveBeenCalledWith(['/temas', 99]);
  });

  it('muestra el error del servidor al publicar', () => {
    const fixture = crear();
    facade.publicarTema.and.returnValue(throwError(() => new HttpErrorResponse({ status: 400, error: { mensaje: 'Datos inválidos' } })));
    completar(fixture);
    fixture.componentInstance.guardar();
    expect(notificaciones.error).toHaveBeenCalledWith('Datos inválidos', 'No se pudo guardar el tema');
    expect(fixture.componentInstance.enviando).toBeFalse();
  });

  it('edición: carga el tema y guarda los cambios', () => {
    const fixture = crear({ id: '10' });
    expect(fixture.componentInstance.editando).toBeTrue();
    expect(fixture.componentInstance.form.value.titulo).toBe(tema().titulo);
    completar(fixture);
    fixture.componentInstance.guardar();
    expect(facade.editarTema).toHaveBeenCalledWith(10, jasmine.any(String), jasmine.any(String), 2);
    expect(notificaciones.exito).toHaveBeenCalledWith('Los cambios se guardaron.', 'Tema actualizado');
  });

  it('edición: solo el autor o un admin', () => {
    crear({ id: '10' }, MODERADOR);
    expect(notificaciones.error).toHaveBeenCalledWith(jasmine.any(String), 'Acceso denegado');
    expect(router.navigate).toHaveBeenCalledWith(['/temas', 10]);
  });

  it('edición: un tema baneado solo lo edita un admin', () => {
    crear({ id: '10' }, SOFIA, () => facade.tema$.and.returnValue(of(tema({ estado: 'BANEADO' }))));
    expect(notificaciones.error).toHaveBeenCalledWith('No se puede editar un tema baneado.');
    TestBed.resetTestingModule();
    const fixture = crear({ id: '10' }, ADMIN, () => facade.tema$.and.returnValue(of(tema({ estado: 'BANEADO' }))));
    expect(fixture.componentInstance.form.value.titulo).toBe(tema().titulo);
  });

  it('edición: si el tema no aparece, vuelve al inicio', fakeAsync(() => {
    crear({ id: '77' }, SOFIA, () => facade.tema$.and.returnValue(NEVER));
    tick(8000);
    expect(notificaciones.error).toHaveBeenCalledWith('El tema no existe.');
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  }));
});
