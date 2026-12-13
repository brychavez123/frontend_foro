import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { RegistroComponent } from './registro.component';
import { authFalso, notificacionesFalsas } from '../../../../testing/datos-prueba';

describe('RegistroComponent', () => {
  let auth: ReturnType<typeof authFalso>;
  let usuarios: jasmine.SpyObj<UsuarioService>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  let router: Router;

  function crear() {
    auth = authFalso();
    usuarios = jasmine.createSpyObj('UsuarioService', ['emailDisponible']);
    usuarios.emailDisponible.and.returnValue(of(true));
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: UsuarioService, useValue: usuarios },
        { provide: NotificacionService, useValue: notificaciones },
      ],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(RegistroComponent);
    fixture.detectChanges();
    return fixture;
  }

  function completar(fixture: ReturnType<typeof crear>) {
    fixture.componentInstance.form.setValue({
      nombre: 'Ana Pérez', email: 'ana@foro.cl', fechaNacimiento: '2000-01-01', password: 'Clave123!', confirmar: 'Clave123!', terminos: true,
    });
    tick(400);
  }

  it('no envía un formulario incompleto', () => {
    const fixture = crear();
    fixture.componentInstance.registrar();
    expect(auth.registrar).not.toHaveBeenCalled();
    expect(notificaciones.aviso).toHaveBeenCalled();
  });

  it('detecta contraseñas distintas', () => {
    const fixture = crear();
    const form = fixture.componentInstance.form;
    form.patchValue({ password: 'Clave123!', confirmar: 'Otra123!' });
    form.controls.confirmar.markAsTouched();
    expect(fixture.componentInstance.noCoinciden).toBeTrue();
  });

  it('valida con ms-usuarios que el email no esté registrado', fakeAsync(() => {
    const fixture = crear();
    usuarios.emailDisponible.and.returnValue(of(false));
    fixture.componentInstance.form.controls.email.setValue('admin@foro.cl');
    tick(400);
    expect(fixture.componentInstance.form.controls.email.hasError('emailEnUso')).toBeTrue();
  }));

  it('registra la cuenta y entra al foro', fakeAsync(() => {
    const fixture = crear();
    completar(fixture);
    fixture.componentInstance.registrar();
    expect(auth.registrar).toHaveBeenCalledWith({ nombre: 'Ana Pérez', email: 'ana@foro.cl', password: 'Clave123!', fechaNacimiento: '2000-01-01' });
    expect(notificaciones.exito).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  }));

  it('marca el email si el backend responde 409', fakeAsync(() => {
    const fixture = crear();
    completar(fixture);
    auth.registrar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'Ya existe' } })));
    fixture.componentInstance.registrar();
    expect(fixture.componentInstance.form.controls.email.hasError('emailEnUso')).toBeTrue();
    expect(notificaciones.error).toHaveBeenCalledWith('Ya existe', 'No se pudo crear la cuenta');
  }));

  it('muestra otros errores sin marcar el email', fakeAsync(() => {
    const fixture = crear();
    completar(fixture);
    auth.registrar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    fixture.componentInstance.registrar();
    expect(fixture.componentInstance.form.controls.email.valid).toBeTrue();
    expect(notificaciones.error).toHaveBeenCalled();
    expect(fixture.componentInstance.enviando).toBeFalse();
  }));
});
