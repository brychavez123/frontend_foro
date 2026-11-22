import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Rol } from '../models/models';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';

/** Solo usuarios con sesión iniciada. */
export const autenticadoGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.usuario) return true;
  inject(NotificacionService).info('Inicia sesión para continuar.', 'Necesitas una cuenta');
  return inject(Router).createUrlTree(['/login'], { queryParams: { volver: state.url } });
};

/** Solo invitados (si ya inició sesión, lo manda al inicio). */
export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.usuario ? inject(Router).createUrlTree(['/']) : true;
};

/** Restringe por rol: data: { roles: ['ADMIN'] } */
export const rolGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as Rol[];
  if (!auth.usuario) {
    return router.createUrlTree(['/login'], { queryParams: { volver: state.url } });
  }
  if (auth.tieneRol(...roles)) return true;
  inject(NotificacionService).error('Tu rol no tiene permisos para entrar a esa sección.', 'Acceso denegado');
  return router.createUrlTree(['/']);
};
