import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { ROLES } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, AsyncPipe, FormsModule, AvatarComponent, LogoComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificaciones = inject(NotificacionService);

  menuAbierto = false;
  busqueda = '';

  constructor() {
    // Cierra el menú móvil al navegar
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => (this.menuAbierto = false));
  }

  etiquetaRol(rol: string): string {
    return ROLES.find((r) => r.valor === rol)?.etiqueta ?? rol;
  }

  buscar(): void {
    const q = this.busqueda.trim();
    if (!q) return;
    this.router.navigate(['/buscar'], { queryParams: { q } });
    this.busqueda = '';
  }

  cerrarSesion(): void {
    const nombre = this.auth.usuario?.nombre.split(' ')[0];
    this.auth.logout();
    this.notificaciones.info(`¡Hasta pronto, ${nombre}!`, 'Sesión cerrada');
    this.router.navigate(['/']);
  }
}
