import { COLORES, ROLES, colorPorId } from './models';

describe('models', () => {
  it('colorPorId devuelve siempre el mismo color para el mismo id', () => {
    expect(colorPorId(1)).toBe(COLORES[1]);
    expect(colorPorId(7)).toBe(COLORES[1]);
    expect(colorPorId(-2)).toBe(COLORES[2]);
  });

  it('colorPorId usa el primer color cuando no hay id', () => {
    expect(colorPorId(null)).toBe(COLORES[0]);
    expect(colorPorId(undefined)).toBe(COLORES[0]);
  });

  it('define los 3 roles del sistema', () => {
    expect(ROLES.map((r) => r.valor)).toEqual(['USUARIO', 'MODERADOR', 'ADMIN']);
  });
});
