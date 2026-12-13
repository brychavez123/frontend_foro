import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';

import { mensajeError } from '../../core/http/errores';
import { ROLES } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { Validadores } from '../../core/validators/validadores';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ErrorCampoComponent } from '../../shared/components/error-campo/error-campo.component';
import { EstadoVacioComponent } from '../../shared/components/estado-vacio/estado-vacio.component';
import { PasswordFuerzaComponent } from '../../shared/components/password-fuerza/password-fuerza.component';
import { TemaCardComponent } from '../../shared/components/tema-card/tema-card.component';

type Seccion = 'datos' | 'seguridad' | 'temas';

@Component({
  selector: 'app-perfil',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, AvatarComponent, ErrorCampoComponent, EstadoVacioComponent, PasswordFuerzaComponent, TemaCardComponent],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css',
})
export class PerfilComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly usuarios = inject(UsuarioService);
  private readonly facade = inject(ForoFacade);
  private readonly notificaciones = inject(NotificacionService);

  /** ?seccion=temas */
  seccionInicial = input<string>('', { alias: 'seccion' });
  seccion = signal<Seccion>('datos');

  usuario = toSignal(this.auth.usuario$, { initialValue: null });
  misTemas = toSignal(this.auth.usuario$.pipe(switchMap((u) => (u ? this.facade.temasDeUsuario$(u.id) : of([])))), { initialValue: [] });
  totalLikes = computed(() => this.misTemas().reduce((suma, t) => suma + t.likes.length, 0));
  etiquetaRol = computed(() => ROLES.find((r) => r.valor === this.usuario()?.rol));

  readonly colores = ['#5B4BDB', '#FF7A59', '#22C3A6', '#E84A8A', '#F5A524', '#3A8DFF', '#1E1B3A'];
  readonly hoy = new Date().toISOString().slice(0, 10);
  verPassword = false;
  enviando = false;

  formDatos = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60), Validadores.noVacio(), Validadores.soloLetras()]],
    email: ['', [Validators.required, Validadores.email(), Validators.maxLength(150)],
      [Validadores.disponibleAsync((v) => this.usuarios.emailDisponible(v), 'emailEnUso', () => this.auth.usuario?.email)]],
    fechaNacimiento: ['', [Validators.required, Validadores.edadMinima(13)]],
    bio: ['', [Validators.maxLength(160)]],
    color: [''],
  });

  formPassword = this.fb.nonNullable.group(
    {
      actual: ['', [Validators.required, (c: AbstractControl): ValidationErrors | null =>
        c.value && !this.auth.passwordCorrecta(c.value) ? { passwordIncorrecta: true } : null]],
      nueva: ['', [Validators.required, Validadores.passwordSegura()]],
      confirmar: ['', [Validators.required]],
    },
    { validators: [Validadores.coincidir('nueva', 'confirmar'), Validadores.distinta('actual', 'nueva')] },
  );

  nuevaPassword = toSignal(this.formPassword.controls.nueva.valueChanges, { initialValue: '' });

  ngOnInit(): void {
    if (['datos', 'seguridad', 'temas'].includes(this.seccionInicial())) this.seccion.set(this.seccionInicial() as Seccion);
    this.cargarDatos();
  }

  cargarDatos(): void {
    const u = this.auth.usuario!;
    this.formDatos.reset({ nombre: u.nombre, email: u.email, fechaNacimiento: u.fechaNacimiento, bio: u.bio, color: u.color });
  }

  guardarDatos(): void {
    if (this.formDatos.invalid || this.formDatos.pending) {
      this.formDatos.markAllAsTouched();
      return;
    }
    const datos = this.formDatos.getRawValue();
    this.enviando = true;
    this.usuarios
      .actualizar(this.auth.usuario!.id, {
        nombre: datos.nombre,
        email: datos.email,
        fechaNacimiento: datos.fechaNacimiento,
        bio: datos.bio.trim(),
        color: datos.color || undefined,
      })
      .subscribe({
        next: () => {
          this.enviando = false;
          this.formDatos.markAsPristine();
          this.notificaciones.exito('Tu perfil se actualizó correctamente.', 'Cambios guardados');
        },
        error: (e) => {
          this.enviando = false;
          this.notificaciones.error(mensajeError(e), 'No se pudo guardar');
        },
      });
  }

  cambiarPassword(): void {
    if (this.formPassword.invalid) {
      this.formPassword.markAllAsTouched();
      return;
    }
    const u = this.auth.usuario!;
    this.enviando = true;
    this.usuarios.actualizar(u.id, { nombre: u.nombre, email: u.email, password: this.formPassword.controls.nueva.value }).subscribe({
      next: () => {
        this.enviando = false;
        this.formPassword.reset();
        this.notificaciones.exito('Usa tu nueva contraseña la próxima vez que ingreses.', 'Contraseña actualizada');
      },
      error: (e) => {
        this.enviando = false;
        this.notificaciones.error(mensajeError(e), 'No se pudo cambiar la contraseña');
      },
    });
  }
}
