import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ForoFacade } from '../../core/services/foro.facade';

@Component({
  selector: 'app-categorias',
  imports: [AsyncPipe, RouterLink],
  template: `
    <section class="encabezado-pagina">
      <div class="container">
        <h1 class="h2 fw-bold mb-1">Categorías</h1>
        <p class="text-muted mb-0">Cada categoría es una sala de la plaza. Entra a la que más te guste.</p>
      </div>
    </section>

    <div class="container">
      <div class="row g-4">
        @for (c of facade.categoriasConConteo$ | async; track c.id) {
          <div class="col-12 col-sm-6 col-lg-4">
            <a class="cat-card card-ag" [routerLink]="['/categorias', c.id]" [style.--cat]="c.color">
              <div class="d-flex align-items-center gap-3 mb-3">
                <span class="cat-icono"><i class="bi" [class]="c.icono"></i></span>
                <div>
                  <h2 class="h5 fw-bold mb-0">{{ c.nombre }}</h2>
                  <small class="text-muted">{{ c.totalTemas }} {{ c.totalTemas === 1 ? 'tema activo' : 'temas activos' }}</small>
                </div>
              </div>
              <p class="text-muted mb-3">{{ c.descripcion }}</p>
              <span class="entrar">Entrar <i class="bi bi-arrow-right"></i></span>
            </a>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .cat-card { display: block; height: 100%; padding: 1.5rem; text-decoration: none; color: var(--ag-ink); position: relative; overflow: hidden; transition: .2s; }
    .cat-card::after { content: ''; position: absolute; right: -40px; top: -40px; width: 120px; height: 120px; border-radius: 50%;
      background: color-mix(in srgb, var(--cat) 10%, transparent); transition: .3s; }
    .cat-card:hover { transform: translateY(-4px); box-shadow: var(--ag-shadow-lg); }
    .cat-card:hover::after { transform: scale(1.4); }
    .cat-icono { width: 56px; height: 56px; border-radius: 16px; display: grid; place-items: center; font-size: 1.6rem;
      color: #fff; background: var(--cat); box-shadow: 0 10px 20px color-mix(in srgb, var(--cat) 35%, transparent); }
    .entrar { font-weight: 700; color: var(--cat); }
  `,
})
export class CategoriasComponent {
  readonly facade = inject(ForoFacade);
}
