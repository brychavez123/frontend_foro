import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';
import { UsuarioService } from './usuario.service';
import { API, authFalso, usuarioDto } from '../../../testing/datos-prueba';

describe('UsuarioService (ms-usuarios)', () => {
  let servicio: UsuarioService;
  let control: HttpTestingController;
  let auth: ReturnType<typeof authFalso>;
  const base = `${API.usuarios}/usuarios`;

  beforeEach(() => {
    auth = authFalso();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: auth }],
    });
    servicio = TestBed.inject(UsuarioService);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  function cargar(): void {
    servicio.cargar().subscribe();
    control.expectOne(base).flush([usuarioDto({ id: 1, rol: 'ADMIN' }), usuarioDto()]);
  }

  it('cargar llena la lista de usuarios (ADMIN)', () => {
    cargar();
    expect(servicio.lista.length).toBe(2);
    expect(servicio.obtener(1)?.rol).toBe('ADMIN');
  });

  it('emailDisponible consulta ms-usuarios', () => {
    let disponible: boolean | undefined;
    servicio.emailDisponible(' Ana@Foro.cl ').subscribe((d) => (disponible = d));
    const req = control.expectOne((r) => r.url === `${base}/email-disponible`);
    expect(req.request.params.get('email')).toBe('ana@foro.cl');
    req.flush({ email: 'ana@foro.cl', disponible: false });
    expect(disponible).toBeFalse();
  });

  it('actualizar envía PUT y refresca la lista y la sesión', () => {
    cargar();
    servicio.actualizar(3, { nombre: ' Sofía ', email: 'SOFIA@foro.cl', password: 'Nueva123!' }).subscribe();
    const req = control.expectOne(`${base}/3`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.email).toBe('sofia@foro.cl');
    req.flush(usuarioDto({ nombre: 'Sofía' }));
    expect(servicio.obtener(3)?.nombre).toBe('Sofía');
    expect(auth.actualizarSesion).toHaveBeenCalledWith(jasmine.objectContaining({ id: 3 }), 'Nueva123!');
  });

  it('actualizar no agrega a la lista un usuario no cargado', () => {
    servicio.actualizar(3, { nombre: 'Sofía', email: 'sofia@foro.cl' }).subscribe();
    control.expectOne(`${base}/3`).flush(usuarioDto());
    expect(servicio.lista.length).toBe(0);
  });

  it('cambiarRol envía nombre, email y rol', () => {
    cargar();
    servicio.cambiarRol(3, 'MODERADOR').subscribe();
    const req = control.expectOne(`${base}/3`);
    expect(req.request.body).toEqual({ nombre: 'Sofía Rojas', email: 'sofia@foro.cl', rol: 'MODERADOR' });
    req.flush(usuarioDto({ rol: 'MODERADOR' }));
    expect(servicio.obtener(3)?.rol).toBe('MODERADOR');
  });

  it('cambiarRol falla si el usuario no está cargado', () => {
    let error = '';
    servicio.cambiarRol(77, 'ADMIN').subscribe({ error: (e: Error) => (error = e.message) });
    expect(error).toContain('77');
  });

  it('eliminar quita al usuario de la lista', () => {
    cargar();
    servicio.eliminar(3).subscribe();
    const req = control.expectOne(`${base}/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ mensaje: 'ok' });
    expect(servicio.obtener(3)).toBeUndefined();
  });
});
