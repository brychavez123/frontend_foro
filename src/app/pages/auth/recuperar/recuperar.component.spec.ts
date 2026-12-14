import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { RecuperarComponent } from './recuperar.component';
import { authFalso, notificacionesFalsas } from '../../../../testing/datos-prueba';

describe('RecuperarComponent', () => {
  let auth: ReturnType<typeof authFalso>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  let router: Router;

  function crear() {
    auth = authFalso();
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }, { provide: NotificacionService, useValue: notificaciones }],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(RecuperarComponent);
    fixture.detectChanges();
    return fixture;
  }

  function irAlPaso2(fixture: ReturnType<typeof crear>) {
    fixture.componentInstance.formEmail.setValue({ email: 'sofia@foro.cl' });
    fixture.componentInstance.enviarCodigo();
    fixture.detectChanges();
  }

  function completarPaso2(fixture: ReturnType<typeof crear>) {
    fixture.componentInstance.formNueva.setValue({ codigo: '123456', password: 'Nueva123!', confirmar: 'Nueva123!' });
  }

  it('paso 1: valida el email', () => {
    const fixture = crear();
    fixture.componentInstance.enviarCodigo();
    expect(auth.solicitarRecuperacion).not.toHaveBeenCalled();
  });

  it('paso 1: pide el código a ms-usuarios y lo muestra como correo simulado', () => {
    const fixture = crear();
    irAlPaso2(fixture);
    expect(fixture.componentInstance.paso).toBe(2);
    expect(fixture.componentInstance.codigoEnviado).toBe('123456');
    expect(notificaciones.info).toHaveBeenCalled();
    expect(fixture.componentInstance.email).toBe('sofia@foro.cl');
  });

  it('paso 1: marca el email si no está registrado (404)', () => {
    const fixture = crear();
    auth.solicitarRecuperacion.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    irAlPaso2(fixture);
    expect(fixture.componentInstance.paso).toBe(1);
    expect(fixture.componentInstance.formEmail.controls.email.hasError('emailNoRegistrado')).toBeTrue();
  });

  it('paso 1: muestra otros errores', () => {
    const fixture = crear();
    auth.solicitarRecuperacion.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    irAlPaso2(fixture);
    expect(notificaciones.error).toHaveBeenCalled();
  });

  it('paso 2: valida y cambia la contraseña', () => {
    const fixture = crear();
    irAlPaso2(fixture);
    fixture.componentInstance.cambiarPassword();
    expect(auth.restablecerPassword).not.toHaveBeenCalled();
    completarPaso2(fixture);
    fixture.componentInstance.cambiarPassword();
    expect(auth.restablecerPassword).toHaveBeenCalledWith('sofia@foro.cl', '123456', 'Nueva123!');
    expect(fixture.componentInstance.paso).toBe(3);
    fixture.detectChanges();
    fixture.componentInstance.irALogin();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('paso 2: código incorrecto', () => {
    const fixture = crear();
    irAlPaso2(fixture);
    completarPaso2(fixture);
    auth.restablecerPassword.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'El código ingresado no es correcto' } })));
    fixture.componentInstance.cambiarPassword();
    expect(fixture.componentInstance.paso).toBe(2);
    expect(fixture.componentInstance.formNueva.controls.codigo.hasError('pattern')).toBeTrue();
  });

  it('paso 2: código expirado vuelve al paso 1', () => {
    const fixture = crear();
    irAlPaso2(fixture);
    completarPaso2(fixture);
    auth.restablecerPassword.and.returnValue(throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje: 'El código expiró. Solicita uno nuevo' } })));
    fixture.componentInstance.cambiarPassword();
    expect(fixture.componentInstance.paso).toBe(1);
  });
});
