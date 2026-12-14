import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';
import { API } from '../../../testing/datos-prueba';

describe('authInterceptor', () => {
  let http: HttpClient;
  let control: HttpTestingController;
  const auth = { token: 'dG9rZW4=' as string | null };

  beforeEach(() => {
    auth.token = 'dG9rZW4=';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpClient);
    control = TestBed.inject(HttpTestingController);
  });

  afterEach(() => control.verify());

  it('agrega Authorization Basic a las llamadas de los microservicios', () => {
    http.get(`${API.foro}/temas`).subscribe();
    expect(control.expectOne(`${API.foro}/temas`).request.headers.get('Authorization')).toBe('Basic dG9rZW4=');
  });

  it('no agrega la cabecera a otros dominios', () => {
    http.get('https://otro.cl/datos').subscribe();
    expect(control.expectOne('https://otro.cl/datos').request.headers.has('Authorization')).toBeFalse();
  });

  it('no agrega la cabecera sin sesión', () => {
    auth.token = null;
    http.get(`${API.usuarios}/usuarios`).subscribe();
    expect(control.expectOne(`${API.usuarios}/usuarios`).request.headers.has('Authorization')).toBeFalse();
  });

  it('respeta una cabecera Authorization existente', () => {
    http.get(`${API.moderacion}/moderacion/resumen`, { headers: { Authorization: 'Basic otro' } }).subscribe();
    expect(control.expectOne(`${API.moderacion}/moderacion/resumen`).request.headers.get('Authorization')).toBe('Basic otro');
  });
});
