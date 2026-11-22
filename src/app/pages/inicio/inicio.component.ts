import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { ForoFacade } from '../../core/services/foro.facade';
import { TemaCardComponent } from '../../shared/components/tema-card/tema-card.component';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';

@Component({
  selector: 'app-inicio',
  imports: [AsyncPipe, FormsModule, RouterLink, TemaCardComponent, AvatarComponent],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent {
  readonly facade = inject(ForoFacade);
  private readonly router = inject(Router);

  busqueda = '';

  readonly recientes$ = this.facade.temasActivos$.pipe(map((t) => t.slice(0, 6)));
  readonly populares$ = this.facade.temasActivos$.pipe(map((t) => this.facade.ordenar(t, 'populares').slice(0, 5)));
  readonly destacados$ = this.facade.usuarios$.pipe(map((u) => u.slice(0, 5)));

  buscar(): void {
    const q = this.busqueda.trim();
    this.router.navigate(['/buscar'], { queryParams: q ? { q } : {} });
  }
}
