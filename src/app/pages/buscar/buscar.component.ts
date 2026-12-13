import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';

import { ForoFacade, OrdenTemas } from '../../core/services/foro.facade';
import { EstadoVacioComponent } from '../../shared/components/estado-vacio/estado-vacio.component';
import { TemaCardComponent } from '../../shared/components/tema-card/tema-card.component';

@Component({
  selector: 'app-buscar',
  imports: [FormsModule, RouterLink, TemaCardComponent, EstadoVacioComponent],
  template: `
    <section class="encabezado-pagina">
      <div class="container">
        <h1 class="h2 fw-bold mb-3">Buscar temas</h1>
        <form class="row g-2" (ngSubmit)="aplicar()" role="search">
          <div class="col-12 col-md-6 col-lg-7 position-relative">
            <i class="bi bi-search icono-input"></i>
            <input class="form-control form-control-lg ps-5" type="search" name="texto" [(ngModel)]="texto"
                   placeholder="Escribe una palabra clave…" maxlength="80" aria-label="Texto a buscar" />
          </div>
          <div class="col-6 col-md-3 col-lg-2">
            <select class="form-select form-select-lg" name="categoria" [ngModel]="categoria()" (ngModelChange)="categoria.set(+$event)" aria-label="Categoría">
              <option [ngValue]="0">Todas</option>
              @for (c of categorias(); track c.id) {
                <option [ngValue]="c.id">{{ c.nombre }}</option>
              }
            </select>
          </div>
          <div class="col-6 col-md-3 col-lg-2">
            <select class="form-select form-select-lg" name="orden" [ngModel]="orden()" (ngModelChange)="orden.set($event)" aria-label="Orden">
              <option value="recientes">Recientes</option>
              <option value="populares">Populares</option>
              <option value="comentados">Comentados</option>
            </select>
          </div>
          <div class="col-12 col-lg-1 d-grid">
            <button class="btn btn-ag btn-lg" type="submit" aria-label="Buscar"><i class="bi bi-search"></i></button>
          </div>
        </form>
      </div>
    </section>

    <div class="container">
      <p class="text-muted">
        {{ resultado().length }} {{ resultado().length === 1 ? 'resultado' : 'resultados' }}
        @if (q()) { para <strong>“{{ q() }}”</strong> }
      </p>
      @if (resultado().length) {
        <div class="row g-3">
          @for (t of resultado(); track t.id) {
            <div class="col-12 col-md-6 col-xl-4"><app-tema-card [tema]="t" /></div>
          }
        </div>
      } @else {
        <app-estado-vacio icono="bi-search-heart" titulo="No encontramos temas"
                          mensaje="Prueba con otras palabras o abre tú la conversación.">
          <a class="btn btn-ag" routerLink="/temas/nuevo">Publicar un tema</a>
        </app-estado-vacio>
      }
    </div>
  `,
  styles: `.icono-input { position: absolute; left: 1.4rem; top: 50%; transform: translateY(-50%); color: var(--ag-muted); z-index: 2; }`,
})
export class BuscarComponent implements OnInit {
  private readonly facade = inject(ForoFacade);
  private readonly router = inject(Router);

  /** ?q= de la URL */
  q = input<string>('');
  texto = '';
  categoria = signal(0);
  orden = signal<OrdenTemas>('recientes');

  categorias = toSignal(this.facade.categorias$, { initialValue: [] });
  /** Cada vez que cambia ?q= se busca en ms-foro (GET /api/temas/buscar?q=). */
  private encontrados = toSignal(
    toObservable(computed(() => this.q() ?? '')).pipe(
      switchMap((q) => this.facade.buscarEnServidor$(q).pipe(catchError(() => of([])))),
    ),
    { initialValue: [] },
  );

  /** Filtro por categoría y orden se aplican en el navegador sobre el resultado. */
  resultado = computed(() => {
    const lista = this.encontrados();
    const porCategoria = this.categoria() ? lista.filter((t) => t.categoriaId === this.categoria()) : lista;
    return this.facade.ordenar(porCategoria, this.orden());
  });

  ngOnInit(): void {
    this.texto = this.q() ?? '';
  }

  aplicar(): void {
    const q = this.texto.trim();
    this.router.navigate([], { queryParams: q ? { q } : {} });
  }
}
