import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

/** Validadores personalizados reutilizables en todos los formularios. */
export class Validadores {
  static readonly PASSWORD_MIN = 8;
  static readonly PASSWORD_MAX = 20;

  /** Reglas de seguridad de la contraseña (más de las 4 mínimas que pide el caso). */
  static readonly reglasPassword = [
    { clave: 'minimo', texto: `Al menos ${Validadores.PASSWORD_MIN} caracteres`, prueba: (v: string) => v.length >= Validadores.PASSWORD_MIN },
    { clave: 'maximo', texto: `Máximo ${Validadores.PASSWORD_MAX} caracteres`, prueba: (v: string) => v.length > 0 && v.length <= Validadores.PASSWORD_MAX },
    { clave: 'mayuscula', texto: 'Una letra mayúscula', prueba: (v: string) => /[A-ZÁÉÍÓÚÑ]/.test(v) },
    { clave: 'minuscula', texto: 'Una letra minúscula', prueba: (v: string) => /[a-záéíóúñ]/.test(v) },
    { clave: 'numero', texto: 'Un número', prueba: (v: string) => /\d/.test(v) },
    { clave: 'especial', texto: 'Un carácter especial (!@#$%&*…)', prueba: (v: string) => /[^A-Za-z0-9áéíóúÁÉÍÓÚñÑ\s]/.test(v) },
    { clave: 'sinEspacios', texto: 'Sin espacios', prueba: (v: string) => v.length > 0 && !/\s/.test(v) },
  ];

  static passwordSegura(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const valor: string = control.value ?? '';
      if (!valor) return null; // "required" se encarga del vacío
      const fallidas = Validadores.reglasPassword.filter((r) => !r.prueba(valor)).map((r) => r.clave);
      return fallidas.length ? { passwordDebil: fallidas } : null;
    };
  }

  /** Validador de grupo: dos campos deben coincidir. */
  static coincidir(campo: string, confirmacion: string): ValidatorFn {
    return (grupo: AbstractControl): ValidationErrors | null => {
      const a = grupo.get(campo)?.value;
      const b = grupo.get(confirmacion)?.value;
      return a && b && a !== b ? { noCoinciden: true } : null;
    };
  }

  /** Validador de grupo: la nueva contraseña debe ser distinta a la actual. */
  static distinta(actual: string, nueva: string): ValidatorFn {
    return (grupo: AbstractControl): ValidationErrors | null => {
      const a = grupo.get(actual)?.value;
      const b = grupo.get(nueva)?.value;
      return a && b && a === b ? { igualALaActual: true } : null;
    };
  }

  /** Solo letras (con tildes) y espacios. */
  static soloLetras(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null =>
      control.value && !/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]+$/.test(control.value) ? { soloLetras: true } : null;
  }

  /** Rechaza textos compuestos solo por espacios. */
  static noVacio(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null =>
      typeof control.value === 'string' && control.value.length > 0 && control.value.trim().length === 0
        ? { soloEspacios: true }
        : null;
  }

  /** Email con dominio y extensión (más estricto que Validators.email). */
  static email(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null =>
      control.value && !/^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[A-Za-z]{2,}$/.test(control.value.trim()) ? { emailInvalido: true } : null;
  }

  /** Edad mínima a partir de una fecha de nacimiento (yyyy-mm-dd). */
  static edadMinima(anios: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const nacimiento = new Date(control.value + 'T00:00:00');
      if (Number.isNaN(nacimiento.getTime()) || nacimiento > new Date()) return { fechaInvalida: true };
      const limite = new Date();
      limite.setFullYear(limite.getFullYear() - anios);
      return nacimiento > limite ? { edadMinima: { requerida: anios } } : null;
    };
  }

  /** Valida contra una función (por ejemplo, "el email no está registrado"). */
  static unico(disponible: (valor: string) => boolean, clave = 'yaExiste'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null =>
      control.value && !disponible(control.value) ? { [clave]: true } : null;
  }

  /**
   * Validador asíncrono contra la API (por ejemplo, "el email no está registrado" en ms-usuarios).
   * Espera unos milisegundos para no llamar al servidor en cada tecla y no bloquea el formulario si la API falla.
   */
  static disponibleAsync(
    consulta: (valor: string) => Observable<boolean>,
    clave = 'yaExiste',
    omitir: () => string | null | undefined = () => null,
    esperaMs = 400,
  ): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const valor = String(control.value ?? '').trim();
      if (!valor || valor.toLowerCase() === (omitir() ?? '').toLowerCase()) return of(null);
      return timer(esperaMs).pipe(
        switchMap(() => consulta(valor)),
        map((disponible) => (disponible ? null : { [clave]: true })),
        catchError(() => of(null)),
      );
    };
  }

  /** Solo dígitos con largo exacto (código de verificación). */
  static codigo(largo: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null =>
      control.value && !new RegExp(`^\\d{${largo}}$`).test(control.value) ? { codigo: { largo } } : null;
  }

  /** Puntaje de 0 a 4 para el medidor de fuerza de la contraseña. */
  static fuerza(password: string): number {
    if (!password) return 0;
    const cumplidas = Validadores.reglasPassword.filter((r) => r.prueba(password)).length;
    let puntaje = Math.floor((cumplidas / Validadores.reglasPassword.length) * 4);
    if (password.length >= 12 && cumplidas === Validadores.reglasPassword.length) puntaje = 4;
    return Math.min(puntaje, cumplidas === Validadores.reglasPassword.length ? 4 : 3);
  }
}
