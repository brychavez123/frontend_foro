import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { mensajeError } from '../../../core/http/errores';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Validadores } from '../../../core/validators/validadores';
import { ErrorCampoComponent } from '../../../shared/components/error-campo/error-campo.component';
import { LogoComponent } from '../../../shared/components/logo/logo.component';
import { PasswordFuerzaComponent } from '../../../shared/components/password-fuerza/password-fuerza.component';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, ErrorCampoComponent, LogoComponent, PasswordFuerzaComponent],
  templateUrl: './registro.component.html',
})
export class RegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly usuarios = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  verPassword = false;
  enviando = false;
  readonly hoy = new Date().toISOString().slice(0, 10);

  form = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60), Validadores.noVacio(), Validadores.soloLetras()]],
      email: ['', [Validators.required, Validadores.email(), Validators.maxLength(150)],
        [Validadores.disponibleAsync((v) => this.usuarios.emailDisponible(v), 'emailEnUso')]],
      fechaNacimiento: ['', [Validators.required, Validadores.edadMinima(13)]],
      password: ['', [Validators.required, Validadores.passwordSegura()]],
      confirmar: ['', [Validators.required]],
      terminos: [false, [Validators.requiredTrue]],
    },
    { validators: [Validadores.coincidir('password', 'confirmar')] },
  );

  /** Valor de la contraseña como signal para el medidor de fuerza. */
  password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });

  get noCoinciden(): boolean {
    return this.form.hasError('noCoinciden') && this.form.controls.confirmar.touched;
  }

  registrar(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      this.notificaciones.aviso('Revisa los campos marcados en rojo.', 'Formulario incompleto');
      return;
    }
    const { nombre, email, password, fechaNacimiento } = this.form.getRawValue();
    this.enviando = true;
    this.auth.registrar({ nombre, email, password, fechaNacimiento }).subscribe({
      next: (usuario) => {
        this.enviando = false;
        this.notificaciones.exito(`Tu cuenta fue creada, ${usuario.nombre.split(' ')[0]}. ¡Bienvenido/a a Bralomeo Foro! 🎉`, 'Registro exitoso');
        this.router.navigate(['/']);
      },
      error: (e) => {
        this.enviando = false;
        if (e instanceof HttpErrorResponse && e.status === 409) {
          this.form.controls.email.setErrors({ emailEnUso: true });
          this.form.controls.email.markAsTouched();
        }
        this.notificaciones.error(mensajeError(e), 'No se pudo crear la cuenta');
      },
    });
  }
}
