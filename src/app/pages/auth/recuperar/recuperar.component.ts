import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { mensajeError } from '../../../core/http/errores';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { Validadores } from '../../../core/validators/validadores';
import { ErrorCampoComponent } from '../../../shared/components/error-campo/error-campo.component';
import { PasswordFuerzaComponent } from '../../../shared/components/password-fuerza/password-fuerza.component';

/** Recuperación en 3 pasos: email → código de 6 dígitos (simulado) → nueva contraseña. */
@Component({
  selector: 'app-recuperar',
  imports: [ReactiveFormsModule, RouterLink, ErrorCampoComponent, PasswordFuerzaComponent],
  templateUrl: './recuperar.component.html',
})
export class RecuperarComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  paso: 1 | 2 | 3 = 1;
  codigoEnviado = '';
  verPassword = false;
  enviando = false;

  formEmail = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validadores.email()]],
  });

  formNueva = this.fb.nonNullable.group(
    {
      codigo: ['', [Validators.required, Validadores.codigo(6)]],
      password: ['', [Validators.required, Validadores.passwordSegura()]],
      confirmar: ['', [Validators.required]],
    },
    { validators: [Validadores.coincidir('password', 'confirmar')] },
  );

  password = toSignal(this.formNueva.controls.password.valueChanges, { initialValue: '' });

  get email(): string {
    return this.formEmail.controls.email.value;
  }

  enviarCodigo(): void {
    if (this.formEmail.invalid) {
      this.formEmail.markAllAsTouched();
      return;
    }
    this.enviando = true;
    this.auth.solicitarRecuperacion(this.email).subscribe({
      next: (r) => {
        this.enviando = false;
        this.codigoEnviado = r.codigo;
        this.paso = 2;
        // Simulación del correo: en un sistema real el código llegaría solo al email
        this.notificaciones.info(`Tu código de verificación es ${r.codigo}`, `📧 Correo enviado a ${this.email}`, 12000);
      },
      error: (e) => {
        this.enviando = false;
        if (e instanceof HttpErrorResponse && e.status === 404) {
          this.formEmail.controls.email.setErrors({ emailNoRegistrado: true });
          this.formEmail.controls.email.markAsTouched();
          return;
        }
        this.notificaciones.error(mensajeError(e));
      },
    });
  }

  cambiarPassword(): void {
    if (this.formNueva.invalid) {
      this.formNueva.markAllAsTouched();
      return;
    }
    const { codigo, password } = this.formNueva.getRawValue();
    this.enviando = true;
    this.auth.restablecerPassword(this.email, codigo, password).subscribe({
      next: () => {
        this.enviando = false;
        this.paso = 3;
        this.notificaciones.exito('Ya puedes iniciar sesión con tu nueva contraseña.', 'Contraseña actualizada');
      },
      error: (e) => {
        this.enviando = false;
        const mensaje = mensajeError(e);
        this.notificaciones.error(mensaje);
        if (mensaje.includes('expiró')) {
          this.paso = 1;
          return;
        }
        this.formNueva.controls.codigo.setErrors({ pattern: true });
      },
    });
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}
