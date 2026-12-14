import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import { mensajeError } from '../../core/http/errores';
import { ComentarioVista, TipoContenido } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { Validadores } from '../../core/validators/validadores';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ErrorCampoComponent } from '../../shared/components/error-campo/error-campo.component';
import { EstadoVacioComponent } from '../../shared/components/estado-vacio/estado-vacio.component';
import { ModalConfirmarComponent } from '../../shared/components/modal-confirmar/modal-confirmar.component';
import { ModalMotivoComponent } from '../../shared/components/modal-motivo/modal-motivo.component';
import { TiempoRelativoPipe } from '../../shared/pipes/tiempo-relativo.pipe';

type Pendiente =
  | { tipo: 'eliminar-tema' }
  | { tipo: 'eliminar-comentario'; id: number }
  | { tipo: 'banear-tema' }
  | { tipo: 'banear-comentario'; id: number; texto: string };

@Component({
  selector: 'app-tema-detalle',
  imports: [
    DatePipe, FormsModule, ReactiveFormsModule, RouterLink, AvatarComponent, ErrorCampoComponent,
    EstadoVacioComponent, ModalConfirmarComponent, ModalMotivoComponent, TiempoRelativoPipe,
  ],
  templateUrl: './tema-detalle.component.html',
  styleUrl: './tema-detalle.component.css',
})
export class TemaDetalleComponent {
  private readonly facade = inject(ForoFacade);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly notificaciones = inject(NotificacionService);

  id = input.required<string>();
  private readonly id$ = toObservable(computed(() => Number(this.id())));

  tema = toSignal(this.id$.pipe(switchMap((id) => this.facade.tema$(id))));
  private todos = toSignal(this.id$.pipe(switchMap((id) => this.facade.comentariosDeTema$(id))), { initialValue: [] });
  usuario = toSignal(this.auth.usuario$, { initialValue: null });

  /** Los comentarios baneados solo los ven moderadores y administradores. */
  comentarios = computed(() => {
    const puedeModerar = ['MODERADOR', 'ADMIN'].includes(this.usuario()?.rol ?? '');
    return this.todos().filter((c) => c.estado === 'ACTIVO' || puedeModerar);
  });
  puedeModerar = computed(() => ['MODERADOR', 'ADMIN'].includes(this.usuario()?.rol ?? ''));
  esAutorOAdmin = computed(() => {
    const u = this.usuario();
    const t = this.tema();
    return !!u && !!t && (u.id === t.usuarioId || u.rol === 'ADMIN');
  });
  meGusta = computed(() => !!this.usuario() && !!this.tema()?.likes.includes(this.usuario()!.id));

  pendiente = signal<Pendiente | null>(null);
  editandoId = signal<number | null>(null);
  textoEdicion = '';

  formComentario = this.fb.nonNullable.group({
    contenido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(1000), Validadores.noVacio()]],
  });

  constructor() {
    // Cuenta una vista cada vez que se abre un tema distinto
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.facade.registrarVista(id));
    });
  }

  alternarLike(): void {
    if (!this.usuario()) {
      this.notificaciones.info('Inicia sesión para dar "me gusta".');
      return;
    }
    this.facade.alternarLike(this.tema()!.id).subscribe({
      next: (ahora) => {
        if (ahora) this.notificaciones.exito('Agregaste este tema a tus favoritos ❤️');
      },
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  comentar(): void {
    if (this.formComentario.invalid) {
      this.formComentario.markAllAsTouched();
      return;
    }
    this.facade.comentar(this.tema()!.id, this.formComentario.controls.contenido.value).subscribe({
      next: () => {
        this.formComentario.reset();
        this.notificaciones.exito('Tu respuesta fue publicada.');
      },
      error: (e) => this.notificaciones.error(mensajeError(e), 'No se pudo publicar'),
    });
  }

  puedeEditarComentario(c: ComentarioVista): boolean {
    const u = this.usuario();
    return !!u && (u.id === c.usuarioId || u.rol === 'ADMIN');
  }

  editar(c: ComentarioVista): void {
    this.editandoId.set(c.id);
    this.textoEdicion = c.contenido;
  }

  guardarEdicion(): void {
    const texto = this.textoEdicion.trim();
    if (texto.length < 2 || texto.length > 1000) {
      this.notificaciones.error('El comentario debe tener entre 2 y 1000 caracteres.');
      return;
    }
    this.facade.editarComentario(this.editandoId()!, texto).subscribe({
      next: () => {
        this.editandoId.set(null);
        this.notificaciones.exito('Comentario actualizado.');
      },
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  confirmar(): void {
    const p = this.pendiente();
    if (!p) return;
    this.pendiente.set(null);
    if (p.tipo === 'eliminar-tema') {
      this.facade.eliminarTema(this.tema()!.id).subscribe({
        next: () => {
          this.notificaciones.exito('El tema y sus comentarios fueron eliminados.');
          this.router.navigate(['/']);
        },
        error: (e) => this.notificaciones.error(mensajeError(e)),
      });
    } else if (p.tipo === 'eliminar-comentario') {
      this.facade.eliminarComentario(p.id).subscribe({
        next: () => this.notificaciones.exito('Comentario eliminado.'),
        error: (e) => this.notificaciones.error(mensajeError(e)),
      });
    }
  }

  banear(motivo: string): void {
    const p = this.pendiente();
    if (!p || (p.tipo !== 'banear-tema' && p.tipo !== 'banear-comentario')) return;
    const [tipo, id]: [TipoContenido, number] = p.tipo === 'banear-tema' ? ['TEMA', this.tema()!.id] : ['COMENTARIO', p.id];
    this.pendiente.set(null);
    this.facade.moderar(tipo, id, 'BANEAR', motivo).subscribe({
      next: () => this.notificaciones.aviso('El contenido quedó oculto para los usuarios.', 'Contenido baneado'),
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  desbanear(tipo: TipoContenido, id: number): void {
    this.facade.moderar(tipo, id, 'DESBANEAR').subscribe({
      next: () => this.notificaciones.exito('El contenido vuelve a ser visible.', 'Contenido restaurado'),
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  get resumenBaneo(): string {
    const p = this.pendiente();
    if (p?.tipo === 'banear-comentario') return p.texto.slice(0, 120);
    return this.tema()?.titulo ?? '';
  }
}
