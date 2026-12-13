import { fakeAsync, tick } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';

import { Validadores } from './validadores';

const ctrl = (valor: unknown) => new FormControl(valor);

describe('Validadores', () => {
  describe('passwordSegura (7 reglas)', () => {
    const validar = (v: string) => Validadores.passwordSegura()(ctrl(v));

    it('acepta una contraseña que cumple todo', () => {
      expect(validar('Clave123!')).toBeNull();
    });

    it('ignora el vacío (lo maneja required)', () => {
      expect(validar('')).toBeNull();
      expect(Validadores.passwordSegura()(ctrl(null))).toBeNull();
    });

    it('informa cada regla que falla', () => {
      expect(validar('abc')?.['passwordDebil']).toEqual(jasmine.arrayContaining(['minimo', 'mayuscula', 'numero', 'especial']));
      expect(validar('ABCDEFGH1!')?.['passwordDebil']).toEqual(['minuscula']);
      expect(validar('Abcdefgh1! ')?.['passwordDebil']).toEqual(['sinEspacios']);
      expect(validar('Abcdefghijklmnopqrst1!')?.['passwordDebil']).toEqual(['maximo']);
    });
  });

  it('coincidir y distinta validan grupos', () => {
    const grupo = new FormGroup({ a: ctrl('Uno123!x'), b: ctrl('Dos123!x') });
    expect(Validadores.coincidir('a', 'b')(grupo)).toEqual({ noCoinciden: true });
    expect(Validadores.distinta('a', 'b')(grupo)).toBeNull();
    grupo.setValue({ a: 'Igual1!x', b: 'Igual1!x' });
    expect(Validadores.coincidir('a', 'b')(grupo)).toBeNull();
    expect(Validadores.distinta('a', 'b')(grupo)).toEqual({ igualALaActual: true });
    expect(Validadores.coincidir('x', 'y')(grupo)).toBeNull();
    expect(Validadores.distinta('x', 'y')(grupo)).toBeNull();
  });

  it('soloLetras acepta tildes y rechaza números', () => {
    expect(Validadores.soloLetras()(ctrl('María José'))).toBeNull();
    expect(Validadores.soloLetras()(ctrl('Juan 2'))).toEqual({ soloLetras: true });
    expect(Validadores.soloLetras()(ctrl(''))).toBeNull();
  });

  it('noVacio rechaza solo espacios', () => {
    expect(Validadores.noVacio()(ctrl('   '))).toEqual({ soloEspacios: true });
    expect(Validadores.noVacio()(ctrl(' a '))).toBeNull();
    expect(Validadores.noVacio()(ctrl(''))).toBeNull();
    expect(Validadores.noVacio()(ctrl(5))).toBeNull();
  });

  it('email exige dominio y extensión', () => {
    expect(Validadores.email()(ctrl('ana@foro.cl'))).toBeNull();
    expect(Validadores.email()(ctrl('ana@foro'))).toEqual({ emailInvalido: true });
    expect(Validadores.email()(ctrl(''))).toBeNull();
  });

  it('edadMinima valida la fecha de nacimiento', () => {
    const v = Validadores.edadMinima(13);
    expect(v(ctrl(''))).toBeNull();
    expect(v(ctrl('2000-01-01'))).toBeNull();
    expect(v(ctrl('fecha-mala'))).toEqual({ fechaInvalida: true });
    expect(v(ctrl('2999-01-01'))).toEqual({ fechaInvalida: true });
    const hace5 = new Date();
    hace5.setFullYear(hace5.getFullYear() - 5);
    expect(v(ctrl(hace5.toISOString().slice(0, 10)))).toEqual({ edadMinima: { requerida: 13 } });
  });

  it('unico usa la función de disponibilidad', () => {
    expect(Validadores.unico(() => false)(ctrl('x'))).toEqual({ yaExiste: true });
    expect(Validadores.unico(() => true, 'otro')(ctrl('x'))).toBeNull();
    expect(Validadores.unico(() => false)(ctrl(''))).toBeNull();
  });

  it('codigo exige el largo exacto en dígitos', () => {
    expect(Validadores.codigo(6)(ctrl('123456'))).toBeNull();
    expect(Validadores.codigo(6)(ctrl('12a456'))).toEqual({ codigo: { largo: 6 } });
    expect(Validadores.codigo(6)(ctrl(''))).toBeNull();
  });

  it('fuerza va de 0 a 4', () => {
    expect(Validadores.fuerza('')).toBe(0);
    expect(Validadores.fuerza('abc')).toBeLessThan(3);
    expect(Validadores.fuerza('Clave123!')).toBe(4);
    expect(Validadores.fuerza('ClaveMuyLarga123!')).toBe(4);
    expect(Validadores.fuerza('Clave123 !')).toBe(3);
  });

  describe('disponibleAsync', () => {
    const resultado = (obs: Observable<unknown> | Promise<unknown>) => {
      let valor: unknown = 'pendiente';
      (obs as Observable<unknown>).subscribe((v) => (valor = v));
      return () => valor;
    };

    it('devuelve null sin consultar si el campo está vacío u omitido', fakeAsync(() => {
      const consulta = jasmine.createSpy().and.returnValue(of(false));
      const v = Validadores.disponibleAsync(consulta, 'emailEnUso', () => 'yo@foro.cl');
      expect(resultado(v(ctrl('')))()).toBeNull();
      expect(resultado(v(ctrl('YO@foro.cl')))()).toBeNull();
      expect(consulta).not.toHaveBeenCalled();
    }));

    it('marca el error cuando el valor no está disponible', fakeAsync(() => {
      const v = Validadores.disponibleAsync(() => of(false), 'emailEnUso');
      const leer = resultado(v(ctrl('ana@foro.cl')));
      tick(400);
      expect(leer()).toEqual({ emailEnUso: true });
    }));

    it('no marca error si está disponible o si la API falla', fakeAsync(() => {
      const ok = resultado(Validadores.disponibleAsync(() => of(true))(ctrl('a@b.cl')));
      const falla = resultado(Validadores.disponibleAsync(() => throwError(() => new Error('x')))(ctrl('a@b.cl')));
      tick(400);
      expect(ok()).toBeNull();
      expect(falla()).toBeNull();
    }));
  });
});
