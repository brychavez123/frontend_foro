import { Component, input } from '@angular/core';

/** Logo de Bralomeo Foro: una burbuja de conversación. */
@Component({
  selector: 'app-logo',
  template: `
    <span class="logo d-inline-flex align-items-center gap-2">
      <svg [attr.width]="tamano()" [attr.height]="tamano()" viewBox="0 0 48 48" role="img" aria-label="Bralomeo Foro">
        <defs>
          <linearGradient id="foroGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#7C6CF2" />
            <stop offset="1" stop-color="#FF7A59" />
          </linearGradient>
        </defs>
        <path d="M8 6h32a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H22l-9 8v-8H8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="url(#foroGrad)" />
        <path d="M12 15h24l-12-6z" fill="#fff" opacity=".95" />
        <rect x="14" y="17" width="3.2" height="11" rx="1" fill="#fff" />
        <rect x="22.4" y="17" width="3.2" height="11" rx="1" fill="#fff" />
        <rect x="30.8" y="17" width="3.2" height="11" rx="1" fill="#fff" />
        <rect x="12" y="28.5" width="24" height="2.6" rx="1.3" fill="#fff" />
      </svg>
      @if (conTexto()) {
        <span class="logo-texto" [class.claro]="claro()">Bralomeo<span class="punto">.</span><span class="sub">foro</span></span>
      }
    </span>
  `,
  styles: `
    .logo-texto { font-weight: 800; font-size: 1.45rem; letter-spacing: -.03em; color: var(--ag-ink); }
    .logo-texto.claro { color: #fff; }
    .punto { color: var(--ag-coral); }
    .sub { font-weight: 600; font-size: .62em; letter-spacing: .04em; text-transform: uppercase; margin-left: .25rem; color: var(--ag-primary); vertical-align: middle; }
    .logo-texto.claro .sub { color: #ffd29d; }
  `,
})
export class LogoComponent {
  tamano = input(36);
  conTexto = input(true);
  claro = input(false);
}
