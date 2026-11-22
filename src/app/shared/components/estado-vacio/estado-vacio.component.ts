import { Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vacio',
  template: `
    <div class="text-center py-5 px-3 vacio">
      <div class="icono mx-auto mb-3"><i class="bi" [class]="icono()"></i></div>
      <h3 class="h5 fw-bold">{{ titulo() }}</h3>
      <p class="text-muted mb-3">{{ mensaje() }}</p>
      <ng-content />
    </div>
  `,
  styles: `
    .icono { width: 72px; height: 72px; border-radius: 22px; display: grid; place-items: center; font-size: 2rem;
      background: var(--ag-primary-soft); color: var(--ag-primary); }
  `,
})
export class EstadoVacioComponent {
  icono = input('bi-chat-square-dots');
  titulo = input('Nada por aquí todavía');
  mensaje = input('');
}
