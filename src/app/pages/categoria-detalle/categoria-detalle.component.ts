import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import { ForoFacade, OrdenTemas } from '../../core/services/foro.facade';
import { EstadoVacioComponent } from '../../shared/components/estado-vacio/estado-vacio.component';
import { TemaCardComponent } from '../../shared/components/tema-card/tema-card.component';

@Component({
  selector: 'app-categoria-detalle',
  imports: [AsyncPipe, FormsModule, RouterLink, TemaCardComponent, EstadoVacioComponent],
  template: `
    @if (categoria(); as c) {
      <section class="banner" [style.--cat]="c.color">
        <div class="container">
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-3">
              <li class="breadcrumb-item"><a routerLink="/">Inicio</a></li>
              <li class="breadcrumb-item"><a routerLink="/categorias">Categorías</a></li>
              <li class="breadcrumb-item active" aria-current="page">{{ c.nombre }}</li>
            </ol>
          </nav>
          <div class="d-flex flex-column flex-md-row align-items-md-center gap-3">
            <span class="cat-icono"><i class="bi" [class]="c.icono"></i></span>
            <div class="flex-grow-1">
              <h1 class="h2 fw-bold mb-1">{{ c.nombre }}</h1>
              <p class="mb-0 opacity-75">{{ c.descripcion }}</p>
            </div>
            @if (facade.usuario$ | async) {
              <a class="btn btn-light fw-semibold" routerLink="/temas/nuevo" [queryParams]="{ categoria: c.id }">
                <i class="bi bi-plus-lg"></i> Nuevo tema aquí
              </a>
            }
          </div>
        </div>
      </section>

      <div class="container">
        <div class="filtros card-ag p-3 mb-4 d-flex flex-column flex-sm-row gap-2">
          <div class="position-relative flex-grow-1">
            <i class="bi bi-funnel icono-input"></i>
            <input class="form-control ps-5" type="search" placeholder="Filtrar temas de esta categoría…"
                   [ngModel]="filtro()" (ngModelChange)="filtro.set($event)" maxlength="80" aria-label="Filtrar temas" />
          </div>
          <select class="form-select w-auto" [ngModel]="orden()" (ngModelChange)="orden.set($event)" aria-label="Ordenar">
            <option value="recientes">Más recientes</option>
            <option value="populares">Más populares</option>
            <option value="comentados">Más comentados</option>
          </select>
        </div>

        @if (resultado().length) {
          <div class="row g-3">
            @for (t of resultado(); track t.id) {
              <div class="col-12 col-md-6 col-xl-4"><app-tema-card [tema]="t" /></div>
            }
          </div>
        } @else {
          <app-estado-vacio icono="bi-chat-square-heart" titulo="Aún no hay temas aquí"
                            mensaje="Sé la primera persona en abrir la conversación en esta categoría.">
            <a class="btn btn-ag" routerLink="/temas/nuevo" [queryParams]="{ categoria: c.id }">Publicar un tema</a>
          </app-estado-vacio>
        }
      </div>
    } @else {
      <div class="container py-5">
        <app-estado-vacio icono="bi-question-circle" titulo="Categoría no encontrada" mensaje="Puede que haya sido eliminada.">
          <a class="btn btn-ag" routerLink="/categorias">Ver categorías</a>
        </app-estado-vacio>
      </div>
    }
  `,
  styles: `
    .banner { background: linear-gradient(135deg, var(--cat), color-mix(in srgb, var(--cat) 60%, #1e1b3a)); color: #fff; padding: 2.5rem 0; margin-bottom: 2rem; }
    .banner .breadcrumb a { color: rgba(255,255,255,.8); }
    .banner .breadcrumb-item.active, .banner .breadcrumb-item::before { color: #fff !important; }
    .cat-icono { width: 64px; height: 64px; border-radius: 18px; display: grid; place-items: center; font-size: 1.9rem; background: rgba(255,255,255,.18); }
    .icono-input { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--ag-muted); }
  `,
})
export class CategoriaDetalleComponent {
  readonly facade = inject(ForoFacade);

  /** Parámetro :id de la ruta (withComponentInputBinding). */
  id = input.required<string>();

  filtro = signal('');
  orden = signal<OrdenTemas>('recientes');

  private readonly id$ = toObservable(computed(() => Number(this.id())));
  categoria = toSignal(this.id$.pipe(switchMap((id) => this.facade.categoria$(id))));
  private temas = toSignal(this.id$.pipe(switchMap((id) => this.facade.temasDeCategoria$(id))), { initialValue: [] });

  resultado = computed(() => this.facade.buscar(this.temas(), this.filtro(), this.orden()));
}
