import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Validadores } from '../../../core/validators/validadores';
import { ErrorCampoComponent } from '../error-campo/error-campo.component';

/** Modal para banear: pide un motivo (obligatorio, 5 a 500 caracteres). */
@Component({
  selector: 'app-modal-motivo',
  imports: [ReactiveFormsModule, ErrorCampoComponent],
  template: `
    @if (abierto()) {
      <div class="modal-ag-fondo" (click)="cancelar.emit()"></div>
      <div class="modal-ag" role="dialog" aria-modal="true" aria-labelledby="tituloMotivo">
        <div class="d-flex align-items-center gap-2 mb-1">
          <i class="bi bi-slash-circle text-danger fs-4"></i>
          <h2 id="tituloMotivo" class="h5 fw-bold mb-0">{{ titulo() }}</h2>
        </div>
        <p class="text-muted small mb-3">“{{ resumen() }}”</p>

        <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
          <p class="form-label mb-2">Motivo frecuente</p>
          <div class="d-flex flex-wrap gap-2 mb-3">
            @for (m of motivos; track m) {
              <button type="button" class="btn btn-sm btn-chip" [class.activo]="form.controls.motivo.value === m" (click)="elegir(m)">{{ m }}</button>
            }
          </div>
          <label for="motivo" class="form-label">Motivo del baneo</label>
          <textarea id="motivo" class="form-control" rows="3" formControlName="motivo" maxlength="500"
                    placeholder="Explica por qué este contenido incumple las normas"
                    [class.is-invalid]="form.controls.motivo.invalid && form.controls.motivo.touched"></textarea>
          <div class="d-flex justify-content-between">
            <app-error-campo [control]="form.controls.motivo" campo="El motivo" />
            <small class="text-muted ms-auto mt-1">{{ form.controls.motivo.value.length }}/500</small>
          </div>
          <div class="d-flex flex-column-reverse flex-sm-row gap-2 justify-content-end mt-4">
            <button type="button" class="btn btn-light px-4" (click)="cancelar.emit()">Cancelar</button>
            <button type="submit" class="btn btn-danger px-4"><i class="bi bi-slash-circle"></i> Banear</button>
          </div>
        </form>
      </div>
    }
  `,
})
export class ModalMotivoComponent {
  private readonly fb = inject(FormBuilder);

  abierto = input(false);
  titulo = input('Banear contenido');
  resumen = input('');

  confirmar = output<string>();
  cancelar = output<void>();

  readonly motivos = ['Lenguaje ofensivo', 'Spam o publicidad', 'Contenido ilegal', 'Fuera de tema', 'Información falsa'];

  form = this.fb.nonNullable.group({
    motivo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500), Validadores.noVacio()]],
  });

  constructor() {
    // Limpia el formulario cada vez que se abre
    effect(() => {
      if (this.abierto()) this.form.reset();
    });
  }

  elegir(motivo: string): void {
    this.form.controls.motivo.setValue(motivo);
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.confirmar.emit(this.form.controls.motivo.value.trim());
  }
}
