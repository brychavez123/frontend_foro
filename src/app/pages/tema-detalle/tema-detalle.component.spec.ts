import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { TemaDetalleComponent } from './tema-detalle.component';
import { ADMIN, MODERADOR, SOFIA, authFalso, comentario, facadeFalsa, notificacionesFalsas, tema } from '../../../testing/datos-prueba';

describe('TemaDetalleComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  let router: Router;
  const errorHttp = () => throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Conflicto' } }));

  function crear(usuario: typeof SOFIA | null = SOFIA, ajustar?: () => void) {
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
    const fixture = TestBed.createComponent(TemaDetalleComponent);
    fixture.componentRef.setInput('id', '10');
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el tema, sus respuestas y registra una vista', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('teclado');
    expect(el.textContent).toContain('Switches marrones');
    expect(facade.registrarVista).toHaveBeenCalledWith(10);
    expect(fixture.componentInstance.esAutorOAdmin()).toBeTrue();
    expect(fixture.componentInstance.meGusta()).toBeFalse();
  });

  it('tema inexistente', () => {
    const fixture = crear(SOFIA, () => facade.tema$.and.returnValue(of(undefined)));
    expect(fixture.nativeElement.textContent).toContain('Tema no encontrado');
  });

  it('un usuario no ve un tema baneado; un moderador sí', () => {
    const baneado = () => facade.tema$.and.returnValue(of(tema({ estado: 'BANEADO', motivoBaneo: 'Spam' })));
    expect(crear(SOFIA, baneado).nativeElement.textContent).toContain('retirado por moderación');
    TestBed.resetTestingModule();
    const fixture = crear(MODERADOR, baneado);
    expect(fixture.nativeElement.textContent).toContain('Tema baneado.');
  });

  it('los comentarios baneados solo los ven moderadores', () => {
    const conBaneado = () => facade.comentariosDeTema$.and.returnValue(of([comentario(), comentario({ id: 101, estado: 'BANEADO', motivoBaneo: 'Ofensivo', autor: { id: 2, nombre: 'Mod', color: '#000', rol: 'ADMIN' } })]));
    expect(crear(SOFIA, conBaneado).componentInstance.comentarios().length).toBe(1);
    TestBed.resetTestingModule();
    const fixture = crear(MODERADOR, conBaneado);
    expect(fixture.componentInstance.comentarios().length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Baneado: Ofensivo');
  });

  it('invitado: me gusta pide iniciar sesión', () => {
    const fixture = crear(null);
    fixture.componentInstance.alternarLike();
    expect(facade.alternarLike).not.toHaveBeenCalled();
    expect(notificaciones.info).toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Inicia sesión para unirte');
  });

  it('me gusta llama a ms-foro', () => {
    const fixture = crear();
    fixture.componentInstance.alternarLike();
    expect(facade.alternarLike).toHaveBeenCalledWith(10);
    expect(notificaciones.exito).toHaveBeenCalled();
    facade.alternarLike.and.returnValue(of(false));
    fixture.componentInstance.alternarLike();
    expect(notificaciones.exito).toHaveBeenCalledTimes(1);
    facade.alternarLike.and.returnValue(errorHttp());
    fixture.componentInstance.alternarLike();
    expect(notificaciones.error).toHaveBeenCalledWith('Conflicto');
  });

  it('comentar valida y publica', () => {
    const fixture = crear();
    fixture.componentInstance.comentar();
    expect(facade.comentar).not.toHaveBeenCalled();
    fixture.componentInstance.formComentario.setValue({ contenido: 'Muy buen aporte' });
    fixture.componentInstance.comentar();
    expect(facade.comentar).toHaveBeenCalledWith(10, 'Muy buen aporte');
    expect(fixture.componentInstance.formComentario.value.contenido).toBe('');
    facade.comentar.and.returnValue(errorHttp());
    fixture.componentInstance.formComentario.setValue({ contenido: 'Otro aporte' });
    fixture.componentInstance.comentar();
    expect(notificaciones.error).toHaveBeenCalledWith('Conflicto', 'No se pudo publicar');
  });

  it('editar un comentario propio', () => {
    const fixture = crear(ADMIN);
    const c = fixture.componentInstance;
    expect(c.puedeEditarComentario(comentario())).toBeTrue();
    c.editar(comentario());
    fixture.detectChanges();
    expect(c.editandoId()).toBe(100);
    c.textoEdicion = 'x';
    c.guardarEdicion();
    expect(notificaciones.error).toHaveBeenCalled();
    c.textoEdicion = 'Texto editado';
    c.guardarEdicion();
    expect(facade.editarComentario).toHaveBeenCalledWith(100, 'Texto editado');
    expect(c.editandoId()).toBeNull();
    facade.editarComentario.and.returnValue(errorHttp());
    c.editar(comentario());
    c.guardarEdicion();
    expect(notificaciones.error).toHaveBeenCalledWith('Conflicto');
  });

  it('puedeEditarComentario sin sesión o de otro usuario', () => {
    expect(crear(null).componentInstance.puedeEditarComentario(comentario())).toBeFalse();
    TestBed.resetTestingModule();
    expect(crear(SOFIA).componentInstance.puedeEditarComentario(comentario())).toBeFalse();
  });

  it('eliminar el tema y un comentario', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.confirmar();
    c.pendiente.set({ tipo: 'eliminar-tema' });
    fixture.detectChanges();
    c.confirmar();
    expect(facade.eliminarTema).toHaveBeenCalledWith(10);
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    c.pendiente.set({ tipo: 'eliminar-comentario', id: 100 });
    c.confirmar();
    expect(facade.eliminarComentario).toHaveBeenCalledWith(100);
    expect(c.pendiente()).toBeNull();
  });

  it('errores al eliminar', () => {
    const fixture = crear();
    facade.eliminarTema.and.returnValue(errorHttp());
    facade.eliminarComentario.and.returnValue(errorHttp());
    fixture.componentInstance.pendiente.set({ tipo: 'eliminar-tema' });
    fixture.componentInstance.confirmar();
    fixture.componentInstance.pendiente.set({ tipo: 'eliminar-comentario', id: 100 });
    fixture.componentInstance.confirmar();
    expect(notificaciones.error).toHaveBeenCalledTimes(2);
  });

  it('banear y desbanear desde el detalle (ms-moderacion)', () => {
    const fixture = crear(MODERADOR);
    const c = fixture.componentInstance;
    c.banear('ignorado');
    c.pendiente.set({ tipo: 'eliminar-tema' });
    c.banear('ignorado');
    expect(facade.moderar).not.toHaveBeenCalled();

    c.pendiente.set({ tipo: 'banear-tema' });
    expect(c.resumenBaneo).toContain('teclado');
    fixture.detectChanges();
    c.banear('Spam o publicidad');
    expect(facade.moderar).toHaveBeenCalledWith('TEMA', 10, 'BANEAR', 'Spam o publicidad');

    c.pendiente.set({ tipo: 'banear-comentario', id: 100, texto: 'Comentario ofensivo' });
    expect(c.resumenBaneo).toBe('Comentario ofensivo');
    c.banear('Lenguaje ofensivo');
    expect(facade.moderar).toHaveBeenCalledWith('COMENTARIO', 100, 'BANEAR', 'Lenguaje ofensivo');
    expect(notificaciones.aviso).toHaveBeenCalledTimes(2);

    c.desbanear('TEMA', 10);
    expect(facade.moderar).toHaveBeenCalledWith('TEMA', 10, 'DESBANEAR');
    expect(notificaciones.exito).toHaveBeenCalled();
  });

  it('errores al moderar', () => {
    const fixture = crear(MODERADOR);
    facade.moderar.and.returnValue(errorHttp());
    fixture.componentInstance.pendiente.set({ tipo: 'banear-tema' });
    fixture.componentInstance.banear('Spam o publicidad');
    fixture.componentInstance.desbanear('COMENTARIO', 100);
    expect(notificaciones.error).toHaveBeenCalledTimes(2);
  });

  it('resumenBaneo vacío si no hay tema', () => {
    const fixture = crear(SOFIA, () => facade.tema$.and.returnValue(of(undefined)));
    expect(fixture.componentInstance.resumenBaneo).toBe('');
  });
});
