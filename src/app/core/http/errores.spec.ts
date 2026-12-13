import { HttpErrorResponse } from '@angular/common/http';

import { mensajeError } from './errores';

const error = (status: number, cuerpo: unknown = null) => new HttpErrorResponse({ status, error: cuerpo });

describe('mensajeError', () => {
  it('usa el mensaje por defecto si no es un error HTTP', () => {
    expect(mensajeError(new Error('x'))).toContain('error inesperado');
    expect(mensajeError('x', 'Otro')).toBe('Otro');
  });

  it('avisa cuando los microservicios no responden', () => {
    expect(mensajeError(error(0))).toContain('No se pudo conectar');
  });

  it('prioriza los detalles de validación del backend', () => {
    expect(mensajeError(error(400, { mensaje: 'Error', detalles: { nombre: 'Nombre corto', email: 'Email inválido' } })))
      .toBe('Nombre corto. Email inválido');
  });

  it('usa el campo mensaje del ErrorResponse', () => {
    expect(mensajeError(error(409, { mensaje: 'Ya existe' }))).toBe('Ya existe');
  });

  it('tiene mensajes para 401, 403 y 404', () => {
    expect(mensajeError(error(401))).toContain('iniciar sesión');
    expect(mensajeError(error(403))).toContain('permisos');
    expect(mensajeError(error(404))).toContain('no existe');
    expect(mensajeError(error(500), 'Falla')).toBe('Falla');
  });
});
