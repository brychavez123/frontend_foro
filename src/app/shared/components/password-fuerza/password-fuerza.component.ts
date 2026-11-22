import { Component, computed, input } from '@angular/core';

import { Validadores } from '../../../core/validators/validadores';

/** Medidor de fuerza + checklist de las reglas de la contraseña en tiempo real. */
@Component({
  selector: 'app-password-fuerza',
  template: `
    <div class="fuerza mt-2">
      <div class="barras" [attr.data-nivel]="nivel()">
        <span></span><span></span><span></span><span></span>
      </div>
      <small class="etiqueta">{{ etiqueta() }}</small>
    </div>
    <ul class="reglas list-unstyled row row-cols-1 row-cols-sm-2 g-1 mt-1 mb-0">
      @for (regla of reglas(); track regla.clave) {
        <li class="col" [class.ok]="regla.ok">
          <i class="bi" [class.bi-check-circle-fill]="regla.ok" [class.bi-circle]="!regla.ok"></i> {{ regla.texto }}
        </li>
      }
    </ul>
  `,
  styles: `
    .fuerza { display: flex; align-items: center; gap: .75rem; }
    .barras { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; flex: 1; }
    .barras span { height: 6px; border-radius: 4px; background: var(--ag-line); transition: background .25s; }
    .barras[data-nivel="1"] span:nth-child(-n+1) { background: #E5484D; }
    .barras[data-nivel="2"] span:nth-child(-n+2) { background: var(--ag-amber); }
    .barras[data-nivel="3"] span:nth-child(-n+3) { background: #3A8DFF; }
    .barras[data-nivel="4"] span { background: var(--ag-mint); }
    .etiqueta { min-width: 80px; text-align: right; font-weight: 600; color: var(--ag-muted); }
    .reglas li { font-size: .8rem; color: var(--ag-muted); }
    .reglas li.ok { color: #138a74; }
  `,
})
export class PasswordFuerzaComponent {
  password = input<string>('');

  nivel = computed(() => Validadores.fuerza(this.password()));
  etiqueta = computed(() => ['', 'Débil', 'Regular', 'Buena', 'Excelente'][this.nivel()] || 'Sin escribir');
  reglas = computed(() =>
    Validadores.reglasPassword.map((r) => ({ clave: r.clave, texto: r.texto, ok: r.prueba(this.password() ?? '') })),
  );
}
