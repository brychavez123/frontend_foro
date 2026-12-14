import { Component, OnInit, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, filter, take, timeout } from 'rxjs';

import { Tema } from '../../core/models/models';

import { mensajeError } from '../../core/http/errores';
import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { Validadores } from '../../core/validators/validadores';
import { ErrorCampoComponent } from '../../shared/components/error-campo/error-campo.component';

/** Crear (/temas/nuevo) o editar (/temas/:id/editar) un tema. */
@Component({
  selector: 'app-tema-form',
  imports: [ReactiveFormsModule, RouterLink, ErrorCampoComponent],
  templateUrl: './tema-form.component.html',
})
export class TemaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(ForoFacade);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  /** :id de la ruta (solo al editar) y ?categoria= para preseleccionar. */
  id = input<string>();
  categoria = input<string>();

  categorias = toSignal(this.facade.categorias$, { initialValue: [] });
  editando = false;
  vistaPrevia = false;
  enviando = false;

  form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(150), Validadores.noVacio()]],
    categoriaId: [0, [Validators.required, Validators.min(1)]],
    contenido: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(4000), Validadores.noVacio()]],
  });

  ngOnInit(): void {
    if (this.categoria()) this.form.controls.categoriaId.setValue(Number(this.categoria()));
    if (!this.id()) return;

    this.editando = true;
    this.facade
      .tema$(Number(this.id()))
      .pipe(filter(Boolean), take(1), timeout(8000))
      .subscribe({
        error: () => {
          this.notificaciones.error('El tema no existe.');
          this.router.navigate(['/']);
        },
        next: (tema) => {
          if (!this.auth.esAutorOAdmin(tema.usuarioId)) {
            this.notificaciones.error('Solo el autor o un administrador pueden editar este tema.', 'Acceso denegado');
            this.router.navigate(['/temas', tema.id]);
            return;
          }
          if (tema.estado === 'BANEADO' && !this.auth.tieneRol('ADMIN')) {
            this.notificaciones.error('No se puede editar un tema baneado.');
            this.router.navigate(['/temas', tema.id]);
            return;
          }
          this.form.setValue({ titulo: tema.titulo, categoriaId: tema.categoriaId, contenido: tema.contenido });
        },
      });
  }

  get categoriaSeleccionada() {
    return this.categorias().find((c) => c.id === Number(this.form.controls.categoriaId.value));
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.vistaPrevia = false;
      this.notificaciones.aviso('Revisa los campos marcados en rojo.', 'Formulario incompleto');
      return;
    }
    const { titulo, contenido, categoriaId } = this.form.getRawValue();
    const peticion: Observable<Tema> = this.editando
      ? this.facade.editarTema(Number(this.id()), titulo, contenido, Number(categoriaId))
      : this.facade.publicarTema(titulo, contenido, Number(categoriaId));
    this.enviando = true;
    peticion.subscribe({
      next: (tema) => {
        this.enviando = false;
        if (this.editando) this.notificaciones.exito('Los cambios se guardaron.', 'Tema actualizado');
        else this.notificaciones.exito('Tu tema ya está visible para la comunidad.', '¡Publicado! 🎉');
        this.router.navigate(['/temas', tema.id]);
      },
      error: (e) => {
        this.enviando = false;
        this.notificaciones.error(mensajeError(e), 'No se pudo guardar el tema');
      },
    });
  }
}
