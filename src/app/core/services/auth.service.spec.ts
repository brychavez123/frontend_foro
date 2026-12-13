import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService, codificarBasic, decodificarBasic } from './auth.service';
import { API, usuarioDto } from '../../../testing/datos-prueba';

describe('AuthService (ms-usuarios)', () => {
  let servicio: AuthService;
  let control: HttpTestingController;

  function crear(): void {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(AuthService);
    control = TestBed.inject(HttpTestingController);
  }

  function iniciarSesion(email = 'sofia@foro.cl', password = 'Sofia123!', dto = usuarioDto()): void {
    servicio.login(email, password).subscribe();
    control.expectOne(`${API.usuarios}/usuarios/login`).flush({ mensaje: 'ok', usuario: dto });
  }

  beforeEach(() => {
    sessionStorage.clear();
    crear();
  });

  afterEach(() => control.verify());

  it('codifica y decodifica credenciales Basic con tildes', () => {
    const token = codificarBasic('josé@foro.cl', 'Clave:1ñ!');
    expect(decodificarBasic(token)).toEqual({ email: 'josé@foro.cl', password: 'Clave:1ñ!' });
  });

  it('login guarda la sesión y el token', () => {
    let nombre = '';
    servicio.login(' SOFIA@foro.cl ', 'Sofia123!').subscribe((u) => (nombre = u.nombre));
    const req = control.expectOne(`${API.usuarios}/usuarios/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'sofia@foro.cl', password: 'Sofia123!' });
    req.flush({ mensaje: 'ok', usuario: usuarioDto() });

    expect(nombre).toBe('Sofía Rojas');
    expect(servicio.usuario?.id).toBe(3);
    expect(servicio.token).toBe(codificarBasic('sofia@foro.cl', 'Sofia123!'));
    expect(sessionStorage.getItem('foro.sesion')).toContain('Sofía');
  });

  it('recupera la sesión guardada al recargar la página', () => {
    iniciarSesion();
    TestBed.resetTestingModule();
    crear();
    expect(servicio.usuario?.email).toBe('sofia@foro.cl');
    expect(servicio.token).not.toBeNull();
  });

  it('logout limpia la sesión', () => {
    iniciarSesion();
    servicio.logout();
    expect(servicio.usuario).toBeNull();
    expect(servicio.token).toBeNull();
    expect(sessionStorage.getItem('foro.token')).toBeNull();
  });

  it('roles y permisos', () => {
    expect(servicio.tieneRol('USUARIO')).toBeFalse();
    expect(servicio.esAutorOAdmin(3)).toBeFalse();
    iniciarSesion();
    expect(servicio.tieneRol('USUARIO')).toBeTrue();
    expect(servicio.puedeModerar()).toBeFalse();
    expect(servicio.esAutorOAdmin(3)).toBeTrue();
    expect(servicio.esAutorOAdmin(9)).toBeFalse();
    servicio.logout();
    iniciarSesion('admin@foro.cl', 'Admin123!', usuarioDto({ id: 1, rol: 'ADMIN' }));
    expect(servicio.puedeModerar()).toBeTrue();
    expect(servicio.esAutorOAdmin(9)).toBeTrue();
  });

  it('passwordCorrecta compara con la contraseña de la sesión', () => {
    expect(servicio.passwordCorrecta('Sofia123!')).toBeFalse();
    iniciarSesion();
    expect(servicio.passwordCorrecta('Sofia123!')).toBeTrue();
    expect(servicio.passwordCorrecta('otra')).toBeFalse();
  });

  it('registrar crea la cuenta y luego inicia sesión', () => {
    let id = 0;
    servicio.registrar({ nombre: ' Ana ', email: 'ANA@foro.cl', password: 'Clave123!', fechaNacimiento: '2000-01-01' }).subscribe((u) => (id = u.id));
    const alta = control.expectOne(`${API.usuarios}/usuarios`);
    expect(alta.request.body).toEqual({ nombre: 'Ana', email: 'ana@foro.cl', password: 'Clave123!', fechaNacimiento: '2000-01-01' });
    alta.flush(usuarioDto({ id: 9 }));
    control.expectOne(`${API.usuarios}/usuarios/login`).flush({ mensaje: 'ok', usuario: usuarioDto({ id: 9 }) });
    expect(id).toBe(9);
  });

  it('recuperar contraseña en dos pasos', () => {
    let codigo = '';
    let mensaje = '';
    servicio.solicitarRecuperacion(' Sofia@foro.cl').subscribe((r) => (codigo = r.codigo));
    const paso1 = control.expectOne(`${API.usuarios}/usuarios/recuperar`);
    expect(paso1.request.body).toEqual({ email: 'sofia@foro.cl' });
    paso1.flush({ mensaje: 'enviado', codigo: '123456', minutosValidez: 10 });
    expect(codigo).toBe('123456');

    servicio.restablecerPassword('sofia@foro.cl', ' 123456 ', 'Nueva123!').subscribe((m) => (mensaje = m));
    const paso2 = control.expectOne(`${API.usuarios}/usuarios/recuperar/confirmar`);
    expect(paso2.request.body).toEqual({ email: 'sofia@foro.cl', codigo: '123456', password: 'Nueva123!' });
    paso2.flush({ mensaje: 'Contraseña actualizada' });
    expect(mensaje).toBe('Contraseña actualizada');
  });

  it('actualizarSesion renueva los datos y el token', () => {
    iniciarSesion();
    const editado = { ...servicio.usuario!, email: 'nueva@foro.cl', nombre: 'Sofía R.' };
    servicio.actualizarSesion(editado);
    expect(servicio.usuario?.nombre).toBe('Sofía R.');
    expect(decodificarBasic(servicio.token!)).toEqual({ email: 'nueva@foro.cl', password: 'Sofia123!' });

    servicio.actualizarSesion(editado, 'Otra123!');
    expect(servicio.passwordCorrecta('Otra123!')).toBeTrue();

    servicio.actualizarSesion({ ...editado, id: 99, nombre: 'Otro' });
    expect(servicio.usuario?.nombre).toBe('Sofía R.');
  });

  it('sigue funcionando si sessionStorage falla', () => {
    spyOn(sessionStorage, 'setItem').and.throwError('lleno');
    expect(() => iniciarSesion()).not.toThrow();
    expect(servicio.usuario).not.toBeNull();
  });

  it('ignora una sesión guardada corrupta', () => {
    sessionStorage.setItem('foro.sesion', '{malo');
    TestBed.resetTestingModule();
    crear();
    expect(servicio.usuario).toBeNull();
  });
});
