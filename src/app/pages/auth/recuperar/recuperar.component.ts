import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { UsuarioService } from '../../../core/services/usuario.service';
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
  private readonly usuarios = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  paso: 1 | 2 | 3 = 1;
  codigoEnviado = '';
  verPassword = false;

  formEmail = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validadores.email(),
      Validadores.unico((v) => !this.usuarios.emailDisponible(v), 'emailNoRegistrado')]],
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
    this.codigoEnviado = this.auth.solicitarRecuperacion(this.email) ?? '';
    this.paso = 2;
    // Simulación del correo: en un sistema real el código llegaría al email
    this.notificaciones.info(`Tu código de verificación es ${this.codigoEnviado}`, `📧 Correo enviado a ${this.email}`, 12000);
  }

  cambiarPassword(): void {
    if (this.formNueva.invalid) {
      this.formNueva.markAllAsTouched();
      return;
    }
    const { codigo, password } = this.formNueva.getRawValue();
    const resultado = this.auth.restablecerPassword(this.email, codigo, password);
    if (resultado === 'codigo') {
      this.formNueva.controls.codigo.setErrors({ pattern: true });
      this.notificaciones.error('El código ingresado no es correcto.');
      return;
    }
    if (resultado === 'expirado') {
      this.notificaciones.error('El código expiró. Solicita uno nuevo.');
      this.paso = 1;
      return;
    }
    this.paso = 3;
    this.notificaciones.exito('Ya puedes iniciar sesión con tu nueva contraseña.', 'Contraseña actualizada');
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}
