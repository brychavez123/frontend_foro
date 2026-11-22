import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TemaVista } from '../../../core/models/models';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo.pipe';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-tema-card',
  imports: [RouterLink, AvatarComponent, TiempoRelativoPipe],
  template: `
    @let t = tema();
    <article class="tema-card card-ag h-100" [style.--cat]="t.categoria?.color">
      <div class="d-flex align-items-center gap-2 mb-2 flex-wrap">
        <a class="chip-cat" [routerLink]="['/categorias', t.categoriaId]">
          <i class="bi" [class]="t.categoria?.icono"></i> {{ t.categoria?.nombre }}
        </a>
        @if (t.estado === 'BANEADO') {
          <span class="badge-baneado"><i class="bi bi-slash-circle"></i> Baneado</span>
        }
        <small class="text-muted ms-auto">{{ t.fechaCreacion | tiempoRelativo }}</small>
      </div>
      <h3 class="h6 fw-bold mb-2">
        <a class="stretched-link link-tema" [routerLink]="['/temas', t.id]">{{ t.titulo }}</a>
      </h3>
      @if (!compacto()) {
        <p class="text-muted small mb-3 resumen">{{ t.contenido }}</p>
      }
      <div class="d-flex align-items-center gap-2 mt-auto small text-muted">
        <app-avatar [nombre]="t.autor?.nombre ?? '?'" [color]="t.autor?.color ?? '#999'" [tamano]="26" />
        <span class="text-truncate">{{ t.autor?.nombre ?? 'Usuario eliminado' }}</span>
        <span class="ms-auto d-flex gap-3 flex-shrink-0">
          <span title="Me gusta"><i class="bi bi-heart"></i> {{ t.likes.length }}</span>
          <span title="Comentarios"><i class="bi bi-chat"></i> {{ t.totalComentarios }}</span>
          <span title="Vistas" class="d-none d-sm-inline"><i class="bi bi-eye"></i> {{ t.vistas }}</span>
        </span>
      </div>
    </article>
  `,
  styles: `
    .tema-card { position: relative; display: flex; flex-direction: column; padding: 1.15rem 1.25rem; border-top: 4px solid var(--cat, var(--ag-primary)); transition: transform .2s, box-shadow .2s; }
    .tema-card:hover { transform: translateY(-3px); box-shadow: var(--ag-shadow-lg); }
    .chip-cat { position: relative; z-index: 2; font-size: .75rem; font-weight: 600; text-decoration: none; padding: .2rem .6rem; border-radius: 999px;
      color: var(--cat); background: color-mix(in srgb, var(--cat) 12%, white); }
    .link-tema { color: var(--ag-ink); text-decoration: none; }
    .link-tema:hover { color: var(--ag-primary); }
    .resumen { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  `,
})
export class TemaCardComponent {
  tema = input.required<TemaVista>();
  compacto = input(false);
}
