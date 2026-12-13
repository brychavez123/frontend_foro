import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { NavbarComponent } from './navbar.component';
import { ADMIN, SOFIA, authFalso, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('NavbarComponent', () => {
  let auth: ReturnType<typeof authFalso>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  let router: Router;

  function crear(usuario: typeof SOFIA | null) {
    auth = authFalso(usuario);
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), { provide: AuthService, useValue: auth }, { provide: NotificacionService, useValue: notificaciones }],
    });
    router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('invitado: muestra los botones de ingresar y registrarse', () => {
    const fixture = crear(null);
    expect(fixture.nativeElement.textContent).toContain('Ingresar');
  });

  it('admin: muestra su nombre y los accesos de administración', () => {
    const fixture = crear(ADMIN);
    expect(fixture.nativeElement.textContent).toContain('Administrador');
    expect(fixture.componentInstance.etiquetaRol('MODERADOR')).toBe('Moderador');
    expect(fixture.componentInstance.etiquetaRol('OTRO')).toBe('OTRO');
  });

  it('buscar navega con el texto y lo limpia', () => {
    const fixture = crear(null);
    const navegar = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.componentInstance.busqueda = '   ';
    fixture.componentInstance.buscar();
    expect(navegar).not.toHaveBeenCalled();
    fixture.componentInstance.busqueda = ' teclado ';
    fixture.componentInstance.buscar();
    expect(navegar).toHaveBeenCalledWith(['/buscar'], { queryParams: { q: 'teclado' } });
    expect(fixture.componentInstance.busqueda).toBe('');
  });

  it('cerrar sesión avisa y vuelve al inicio', () => {
    const fixture = crear(SOFIA);
    const navegar = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.componentInstance.cerrarSesion();
    expect(auth.logout).toHaveBeenCalled();
    expect(notificaciones.info).toHaveBeenCalledWith('¡Hasta pronto, Sofía!', 'Sesión cerrada');
    expect(navegar).toHaveBeenCalledWith(['/']);
  });

  it('cierra el menú móvil al navegar', async () => {
    const fixture = crear(null);
    fixture.componentInstance.menuAbierto = true;
    await router.navigateByUrl('/categorias');
    expect(fixture.componentInstance.menuAbierto).toBeFalse();
  });
});
