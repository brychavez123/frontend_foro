import { Component, input, output } from '@angular/core';

/** Modal de confirmación controlado por Angular (sin confirm() del navegador). */
@Component({
  selector: 'app-modal-confirmar',
  template: `
    @if (abierto()) {
      <div class="modal-ag-fondo" (click)="cancelar.emit()"></div>
      <div class="modal-ag" role="dialog" aria-modal="true" [attr.aria-label]="titulo()">
        <div class="icono mx-auto mb-3" [class.peligro]="peligro()">
          <i class="bi" [class]="icono()"></i>
        </div>
        <h2 class="h5 fw-bold text-center">{{ titulo() }}</h2>
        <p class="text-muted text-center mb-4">{{ mensaje() }}</p>
        <div class="d-flex flex-column-reverse flex-sm-row gap-2 justify-content-center">
          <button type="button" class="btn btn-light px-4" (click)="cancelar.emit()">Cancelar</button>
          <button type="button" class="btn px-4" [class.btn-danger]="peligro()" [class.btn-ag]="!peligro()" (click)="confirmar.emit()">
            {{ textoBoton() }}
          </button>
        </div>
      </div>
    }
  `,
  styles: `
    .icono { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; font-size: 1.8rem;
      background: var(--ag-primary-soft); color: var(--ag-primary); }
    .icono.peligro { background: #fde8e8; color: #e5484d; }
  `,
})
export class ModalConfirmarComponent {
  abierto = input(false);
  titulo = input('¿Estás seguro?');
  mensaje = input('');
  textoBoton = input('Confirmar');
  icono = input('bi-trash3');
  peligro = input(true);

  confirmar = output<void>();
  cancelar = output<void>();
}
