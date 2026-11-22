import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { NotificacionService } from '../../../core/services/notificacion.service';

@Component({
  selector: 'app-toasts',
  imports: [AsyncPipe],
  template: `
    <div class="toast-zona" aria-live="polite">
      @for (n of servicio.notificaciones$ | async; track n.id) {
        <div class="toast-ag" [class]="'toast-ag ' + n.tipo" role="status">
          <i class="bi" [class]="icono(n.tipo)"></i>
          <div class="flex-grow-1">
            <strong class="d-block">{{ n.titulo }}</strong>
            <span>{{ n.mensaje }}</span>
          </div>
          <button type="button" class="btn-close btn-sm" aria-label="Cerrar" (click)="servicio.cerrar(n.id)"></button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-zona { position: fixed; right: 1rem; bottom: 1rem; z-index: 2000; display: grid; gap: .6rem; width: min(380px, calc(100vw - 2rem)); }
    .toast-ag {
      display: flex; gap: .75rem; align-items: flex-start; padding: .9rem 1rem; border-radius: 14px;
      background: #fff; box-shadow: 0 12px 32px rgba(30, 27, 58, .18); border-left: 5px solid var(--ag-primary);
      animation: entrar .25s ease-out; font-size: .92rem;
    }
    .toast-ag > i { font-size: 1.3rem; line-height: 1; margin-top: .1rem; }
    .exito { border-color: var(--ag-mint); } .exito > i { color: var(--ag-mint); }
    .error { border-color: #E5484D; } .error > i { color: #E5484D; }
    .aviso { border-color: var(--ag-amber); } .aviso > i { color: var(--ag-amber); }
    .info > i { color: var(--ag-primary); }
    @keyframes entrar { from { transform: translateY(12px); opacity: 0; } to { transform: none; opacity: 1; } }
  `,
})
export class ToastsComponent {
  servicio = inject(NotificacionService);

  icono(tipo: string): string {
    return { exito: 'bi-check-circle-fill', error: 'bi-x-octagon-fill', aviso: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' }[tipo] ?? 'bi-bell';
  }
}
