import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { PerfilComponent } from './perfil.component';
import { SOFIA, authFalso, facadeFalsa, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('PerfilComponent', () => {
  let auth: ReturnType<typeof authFalso>;
  let usuarios: jasmine.SpyObj<UsuarioService>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;

  function crear(seccion = '') {
    auth = authFalso(SOFIA);
    usuarios = jasmine.createSpyObj('UsuarioService', ['actualizar', 'emailDisponible']);
    usuarios.actualizar.and.returnValue(of(SOFIA));
    usuarios.emailDisponible.and.returnValue(of(true));
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: UsuarioService, useValue: usuarios },
        { provide: ForoFacade, useValue: facadeFalsa(SOFIA) },
        { provide: NotificacionService, useValue: notificaciones },
      ],
    });
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.componentRef.setInput('seccion', seccion);
    fixture.detectChanges();
    return fixture;
  }

  it('carga los datos del usuario y sus estadísticas', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    expect(c.formDatos.value.nombre).toBe('Sofía Rojas');
    expect(c.misTemas().length).toBe(2);
    expect(c.totalLikes()).toBe(1);
    expect(c.etiquetaRol()?.etiqueta).toBe('Usuario');
    expect(fixture.nativeElement.textContent).toContain('Modificar perfil');
  });

  it('abre la sección indicada en la URL', () => {
    expect(crear('seguridad').componentInstance.seccionActiva()).toBe('seguridad');
    TestBed.resetTestingModule();
    expect(crear('otra').componentInstance.seccionActiva()).toBe('datos');
  });

  it('muestra las secciones de seguridad y temas', () => {
    const fixture = crear();
    fixture.componentInstance.seccionActiva.set('seguridad');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('contraseña');
    fixture.componentInstance.seccionActiva.set('temas');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('app-tema-card').length).toBe(2);
  });

  it('guardar datos valida y llama a ms-usuarios', fakeAsync(() => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.formDatos.controls.nombre.setValue('');
    c.guardarDatos();
    expect(usuarios.actualizar).not.toHaveBeenCalled();

    c.formDatos.patchValue({ nombre: 'Sofía Andrea', bio: ' Nueva bio ', color: '' });
    tick(400);
    c.guardarDatos();
    expect(usuarios.actualizar).toHaveBeenCalledWith(3, jasmine.objectContaining({ nombre: 'Sofía Andrea', bio: 'Nueva bio', color: undefined }));
    expect(notificaciones.exito).toHaveBeenCalled();
  }));

  it('el email propio no se marca como en uso', fakeAsync(() => {
    const fixture = crear();
    usuarios.emailDisponible.and.returnValue(of(false));
    fixture.componentInstance.formDatos.controls.email.setValue('SOFIA@foro.cl');
    tick(400);
    expect(fixture.componentInstance.formDatos.controls.email.valid).toBeTrue();
    fixture.componentInstance.formDatos.controls.email.setValue('admin@foro.cl');
    tick(400);
    expect(fixture.componentInstance.formDatos.controls.email.hasError('emailEnUso')).toBeTrue();
  }));

  it('muestra el error si no se pudo guardar', () => {
    const fixture = crear();
    usuarios.actualizar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Email en uso' } })));
    fixture.componentInstance.guardarDatos();
    expect(notificaciones.error).toHaveBeenCalledWith('Email en uso', 'No se pudo guardar');
  });

  it('cambiar contraseña verifica la actual y llama a ms-usuarios', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.cambiarPassword();
    expect(usuarios.actualizar).not.toHaveBeenCalled();

    auth.passwordCorrecta.and.returnValue(false);
    c.formPassword.controls.actual.setValue('Mala123!');
    expect(c.formPassword.controls.actual.hasError('passwordIncorrecta')).toBeTrue();

    auth.passwordCorrecta.and.returnValue(true);
    c.formPassword.setValue({ actual: 'Sofia123!', nueva: 'Nueva123!', confirmar: 'Nueva123!' });
    c.cambiarPassword();
    expect(usuarios.actualizar).toHaveBeenCalledWith(3, { nombre: 'Sofía Rojas', email: 'sofia@foro.cl', password: 'Nueva123!' });
    expect(c.formPassword.value.nueva).toBe('');
  });

  it('error al cambiar contraseña', () => {
    const fixture = crear();
    usuarios.actualizar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fixture.componentInstance.formPassword.setValue({ actual: 'Sofia123!', nueva: 'Nueva123!', confirmar: 'Nueva123!' });
    fixture.componentInstance.cambiarPassword();
    expect(notificaciones.error).toHaveBeenCalledWith(jasmine.any(String), 'No se pudo cambiar la contraseña');
  });
});
