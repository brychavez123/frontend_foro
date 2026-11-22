import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrado',
  imports: [RouterLink],
  template: `
    <section class="container text-center py-5 my-md-5">
      <div class="codigo">4<span><i class="bi bi-chat-square-dots"></i></span>4</div>
      <h1 class="h3 fw-bold mt-3">Esta conversación no existe</h1>
      <p class="text-muted mb-4">Puede que el enlace esté roto o que la página se haya movido a otra sección del foro.</p>
      <div class="d-flex flex-column flex-sm-row justify-content-center gap-2">
        <a routerLink="/" class="btn btn-ag btn-lg"><i class="bi bi-house"></i> Volver al inicio</a>
        <a routerLink="/categorias" class="btn btn-outline-ag btn-lg">Ver categorías</a>
      </div>
    </section>
  `,
  styles: `
    .codigo { font-size: clamp(5rem, 18vw, 9rem); font-weight: 800; letter-spacing: -.05em; line-height: 1;
      background: linear-gradient(135deg, var(--ag-primary), var(--ag-coral)); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .codigo span { display: inline-block; color: var(--ag-coral); -webkit-text-fill-color: var(--ag-coral); font-size: .7em; vertical-align: middle; margin: 0 .05em; }
  `,
})
export class NoEncontradoComponent {}
