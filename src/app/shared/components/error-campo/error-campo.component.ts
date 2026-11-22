import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Muestra el primer mensaje de error de un control cuando ya fue tocado. */
@Component({
  selector: 'app-error-campo',
  template: `
    @if (control()?.invalid && (control()?.touched || control()?.dirty)) {
      <div class="invalid-feedback d-block"><i class="bi bi-exclamation-circle me-1"></i>{{ mensaje() }}</div>
    }
  `,
})
export class ErrorCampoComponent {
  control = input<AbstractControl | null>(null);
  /** Nombre del campo para armar el mensaje ("El título"…). */
  campo = input('Este campo');

  mensaje(): string {
    const e = this.control()?.errors ?? {};
    const c = this.campo();
    if (e['required']) return `${c} es obligatorio`;
    if (e['requiredTrue']) return 'Debes aceptar para continuar';
    if (e['soloEspacios']) return `${c} no puede contener solo espacios`;
    if (e['minlength']) return `${c} debe tener al menos ${e['minlength'].requiredLength} caracteres`;
    if (e['maxlength']) return `${c} no puede superar los ${e['maxlength'].requiredLength} caracteres`;
    if (e['emailInvalido'] || e['email']) return 'Ingresa un email válido (ej: nombre@correo.cl)';
    if (e['soloLetras']) return `${c} solo puede contener letras y espacios`;
    if (e['emailEnUso']) return 'Este email ya está registrado';
    if (e['emailNoRegistrado']) return 'No existe una cuenta con este email';
    if (e['yaExiste']) return `${c} ya existe`;
    if (e['passwordDebil']) return 'La contraseña no cumple todas las reglas de seguridad';
    if (e['passwordIncorrecta']) return 'La contraseña actual no es correcta';
    if (e['edadMinima']) return `Debes tener al menos ${e['edadMinima'].requerida} años`;
    if (e['fechaInvalida']) return 'Ingresa una fecha válida';
    if (e['codigo']) return `El código debe tener ${e['codigo'].largo} dígitos`;
    if (e['pattern']) return `${c} tiene un formato inválido`;
    return `${c} no es válido`;
  }
}
