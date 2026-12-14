import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';
import { autenticadoGuard, invitadoGuard, rolGuard } from './guards';
import { ADMIN, SOFIA, authFalso, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('guards', () => {
  let auth: ReturnType<typeof authFalso>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  const estado = { url: '/perfil' } as RouterStateSnapshot;
  const ruta = (roles: string[] = []) => ({ data: { roles } }) as unknown as ActivatedRouteSnapshot;

  const ejecutar = (guard: typeof autenticadoGuard, r = ruta()) => TestBed.runInInjectionContext(() => guard(r, estado));
  const url = (resultado: unknown) => TestBed.inject(Router).serializeUrl(resultado as UrlTree);

  function configurar(usuario: typeof SOFIA | null) {
    auth = authFalso(usuario);
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }, { provide: NotificacionService, useValue: notificaciones }],
    });
  }

  it('autenticadoGuard deja pasar con sesión', () => {
    configurar(SOFIA);
    expect(ejecutar(autenticadoGuard)).toBeTrue();
  });

  it('autenticadoGuard redirige al login sin sesión', () => {
    configurar(null);
    expect(url(ejecutar(autenticadoGuard))).toBe('/login?volver=%2Fperfil');
    expect(notificaciones.info).toHaveBeenCalled();
  });

  it('invitadoGuard manda al inicio si ya inició sesión', () => {
    configurar(SOFIA);
    expect(url(ejecutar(invitadoGuard))).toBe('/');
  });

  it('invitadoGuard deja pasar a invitados', () => {
    configurar(null);
    expect(ejecutar(invitadoGuard)).toBeTrue();
  });

  it('rolGuard exige sesión, y luego el rol', () => {
    configurar(null);
    expect(url(ejecutar(rolGuard, ruta(['ADMIN'])))).toBe('/login?volver=%2Fperfil');
  });

  it('rolGuard permite el rol correcto', () => {
    configurar(ADMIN);
    expect(ejecutar(rolGuard, ruta(['ADMIN']))).toBeTrue();
  });

  it('rolGuard rechaza un rol sin permisos', () => {
    configurar(SOFIA);
    expect(url(ejecutar(rolGuard, ruta(['MODERADOR', 'ADMIN'])))).toBe('/');
    expect(notificaciones.error).toHaveBeenCalled();
  });

  it('rolGuard sin data.roles rechaza', () => {
    configurar(SOFIA);
    expect(url(TestBed.runInInjectionContext(() => rolGuard({ data: {} } as ActivatedRouteSnapshot, estado)))).toBe('/');
  });
});
