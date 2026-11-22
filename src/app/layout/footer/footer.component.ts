import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, LogoComponent],
  template: `
    <footer class="footer-ag mt-5">
      <div class="container py-5">
        <div class="row g-4">
          <div class="col-12 col-md-6 col-lg-4">
            <app-logo [claro]="true" />
            <p class="mt-3 mb-0 texto-suave">
              La plaza donde la comunidad conversa. Comparte lo que sabes, pregunta lo que no y respeta a los demás.
            </p>
          </div>
          <div class="col-6 col-md-3 col-lg-2 offset-lg-2">
            <h4 class="titulo">Explorar</h4>
            <ul class="list-unstyled">
              <li><a routerLink="/">Inicio</a></li>
              <li><a routerLink="/categorias">Categorías</a></li>
              <li><a routerLink="/buscar">Buscar temas</a></li>
            </ul>
          </div>
          <div class="col-6 col-md-3 col-lg-2">
            <h4 class="titulo">Tu cuenta</h4>
            <ul class="list-unstyled">
              <li><a routerLink="/login">Ingresar</a></li>
              <li><a routerLink="/registro">Crear cuenta</a></li>
              <li><a routerLink="/recuperar">Recuperar contraseña</a></li>
            </ul>
          </div>
          <div class="col-12 col-lg-2">
            <h4 class="titulo">Normas</h4>
            <ul class="list-unstyled texto-suave small mb-0">
              <li><i class="bi bi-heart"></i> Respeto ante todo</li>
              <li><i class="bi bi-shield-lock"></i> Nada de contenido ilegal</li>
              <li><i class="bi bi-chat-dots"></i> Aporta a la conversación</li>
            </ul>
          </div>
        </div>
        <hr class="my-4" />
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 small texto-suave">
          <span>© {{ anio }} Bralomeo Foro · Desarrollo Full Stack III (DSY2205)</span>
          <button type="button" class="btn btn-sm btn-link p-0 texto-suave text-decoration-none" (click)="restablecer()">
            <i class="bi bi-arrow-counterclockwise"></i> Restablecer datos de demostración
          </button>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer-ag { background: var(--ag-ink); color: #fff; }
    .titulo { font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: #a9a3d9; margin-bottom: .9rem; }
    .texto-suave { color: #c9c5e6 !important; }
    a { color: #fff; text-decoration: none; opacity: .85; line-height: 2; }
    a:hover { opacity: 1; color: var(--ag-coral); }
    li { line-height: 2; }
    hr { border-color: rgba(255,255,255,.15); }
  `,
})
export class FooterComponent {
  private readonly facade = inject(ForoFacade);
  private readonly notificaciones = inject(NotificacionService);
  private readonly router = inject(Router);
  readonly anio = new Date().getFullYear();

  restablecer(): void {
    this.facade.restablecerDemo();
    this.notificaciones.info('Se cargaron nuevamente los usuarios, temas y comentarios de ejemplo.', 'Datos restablecidos');
    this.router.navigate(['/']);
  }
}
