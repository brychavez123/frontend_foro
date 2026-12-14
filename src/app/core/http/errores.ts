import { HttpErrorResponse } from '@angular/common/http';

import { ErrorDto } from './api.models';

/** Traduce un error HTTP de los microservicios a un mensaje legible para el usuario. */
export function mensajeError(error: unknown, porDefecto = 'Ocurrió un error inesperado. Intenta nuevamente.'): string {
  if (!(error instanceof HttpErrorResponse)) return porDefecto;
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que los microservicios estén en ejecución.';
  }
  const cuerpo = (error.error ?? {}) as ErrorDto;
  const detalles = cuerpo.detalles ? Object.values(cuerpo.detalles) : [];
  if (detalles.length) return detalles.join('. ');
  if (cuerpo.mensaje) return cuerpo.mensaje;
  if (error.status === 401) return 'Debes iniciar sesión nuevamente.';
  if (error.status === 403) return 'Tu rol no tiene permisos para realizar esta acción.';
  if (error.status === 404) return 'El recurso solicitado no existe.';
  return porDefecto;
}
