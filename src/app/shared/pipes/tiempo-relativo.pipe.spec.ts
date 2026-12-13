import { TiempoRelativoPipe } from './tiempo-relativo.pipe';

describe('TiempoRelativoPipe', () => {
  const pipe = new TiempoRelativoPipe();
  const hace = (segundos: number) => new Date(Date.now() - segundos * 1000).toISOString();

  it('formatea en español con singular y plural', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(hace(10))).toBe('recién');
    expect(pipe.transform(hace(60))).toBe('hace 1 minuto');
    expect(pipe.transform(hace(7200))).toBe('hace 2 horas');
    expect(pipe.transform(hace(86400 * 3))).toBe('hace 3 días');
    expect(pipe.transform(hace(604800))).toBe('hace 1 semana');
    expect(pipe.transform(hace(2592000 * 2))).toBe('hace 2 meses');
    expect(pipe.transform(hace(31536000))).toBe('hace 1 año');
  });

  it('una fecha futura se muestra como recién', () => {
    expect(pipe.transform(new Date(Date.now() + 99999).toISOString())).toBe('recién');
  });
});
