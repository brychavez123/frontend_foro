import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { FooterComponent } from './layout/footer/footer.component';
import { NavbarComponent } from './layout/navbar/navbar.component';
import { ToastsComponent } from './shared/components/toasts/toasts.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastsComponent],
  template: `
    <a class="visually-hidden-focusable" href="#contenido">Saltar al contenido</a>
    <app-navbar />
    <main id="contenido" class="contenido">
      <router-outlet />
    </main>
    <app-footer />
    <app-toasts />
  `,
  styles: `.contenido { min-height: calc(100vh - 360px); }`,
})
export class AppComponent {}
