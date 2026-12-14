import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { throwError } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { LoginComponent } from './login.component';
import { authFalso, notificacionesFalsas } from '../../../../testing/datos-prueba';

describe('LoginComponent', () => {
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
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('valida email y contraseña antes de llamar a la API', () => {
    const fixture = crear();
    fixture.componentInstance.ingresar();
    expect(auth.login).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.controls.email.touched).toBeTrue();
    fixture.componentInstance.form.controls.email.setValue('correo-malo');
    expect(fixture.componentInstance.form.controls.email.hasError('emailInvalido')).toBeTrue();
  });

  it('las cuentas demo completan el formulario', () => {
    const fixture = crear();
    fixture.componentInstance.errorLogin = 'x';
    fixture.componentInstance.usarDemo(fixture.componentInstance.demo[0]);
    expect(fixture.componentInstance.form.value.email).toBe('admin@foro.cl');
    expect(fixture.componentInstance.errorLogin).toBe('');
  });

  it('inicia sesión contra ms-usuarios y vuelve a la ruta pedida', () => {
    const fixture = crear();
    fixture.componentRef.setInput('volver', '/perfil');
    fixture.componentInstance.usarDemo(fixture.componentInstance.demo[2]);
    fixture.componentInstance.ingresar();
    expect(auth.login).toHaveBeenCalledWith('sofia@foro.cl', 'Sofia123!');
    expect(notificaciones.exito).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/perfil');
    expect(fixture.componentInstance.enviando).toBeFalse();
  });

  it('sin ruta de retorno va al inicio', () => {
    const fixture = crear();
    fixture.componentInstance.usarDemo(fixture.componentInstance.demo[2]);
    fixture.componentInstance.ingresar();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('muestra el error del backend y cuenta los intentos', () => {
    const fixture = crear();
    auth.login.and.returnValue(throwError(() => new HttpErrorResponse({ status: 401, error: { mensaje: 'Email o contraseña incorrectos' } })));
    fixture.componentInstance.usarDemo(fixture.componentInstance.demo[2]);
    fixture.componentInstance.ingresar();
    fixture.detectChanges();
    expect(fixture.componentInstance.errorLogin).toBe('Email o contraseña incorrectos');
    expect(fixture.componentInstance.intentos).toBe(1);
    expect(fixture.componentInstance.form.controls.password.value).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Email o contraseña incorrectos');
  });
});
