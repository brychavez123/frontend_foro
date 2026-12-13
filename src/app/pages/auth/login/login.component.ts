import { Component, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { mensajeError } from '../../../core/http/errores';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { Validadores } from '../../../core/validators/validadores';
import { ErrorCampoComponent } from '../../../shared/components/error-campo/error-campo.component';
import { LogoComponent } from '../../../shared/components/logo/logo.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, ErrorCampoComponent, LogoComponent],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  /** ?volver=/ruta para regresar después de iniciar sesión */
  volver = input<string>('');

  verPassword = false;
  errorLogin = '';
  intentos = 0;
  enviando = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validadores.email(), Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.maxLength(Validadores.PASSWORD_MAX)]],
    recordar: [true],
  });

  /** Cuentas de prueba para la presentación. */
  readonly demo = [
    { rol: 'Administrador', email: 'admin@foro.cl', password: 'Admin123!', icono: 'bi-stars' },
    { rol: 'Moderador', email: 'moderador@foro.cl', password: 'Modera123!', icono: 'bi-shield-check' },
    { rol: 'Usuario', email: 'sofia@foro.cl', password: 'Sofia123!', icono: 'bi-person' },
  ];

  usarDemo(cuenta: { email: string; password: string }): void {
    this.form.patchValue({ email: cuenta.email, password: cuenta.password });
    this.errorLogin = '';
  }

  ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.enviando = true;
    this.errorLogin = '';
    this.auth.login(email, password).subscribe({
      next: (usuario) => {
        this.enviando = false;
        this.notificaciones.exito(`Bienvenido/a de vuelta, ${usuario.nombre.split(' ')[0]} 👋`, 'Sesión iniciada');
        this.router.navigateByUrl(this.volver() || '/');
      },
      error: (e) => {
        this.enviando = false;
        this.intentos++;
        this.errorLogin = mensajeError(e, 'El email o la contraseña no son correctos.');
        this.form.controls.password.reset();
      },
    });
  }
}
