import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

const APIS = Object.values(environment.api);

/**
 * Agrega la cabecera Authorization (HTTP Basic) a las peticiones dirigidas a los microservicios
 * cuando hay una sesión iniciada. Los microservicios validan el email y la contraseña en cada petición.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token;
  const esApi = APIS.some((url) => req.url.startsWith(url));
  if (!token || !esApi || req.headers.has('Authorization')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Basic ${token}` } }));
};
