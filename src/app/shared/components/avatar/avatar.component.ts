import { Component, computed, input } from '@angular/core';

/** Círculo con las iniciales del usuario y su color. */
@Component({
  selector: 'app-avatar',
  template: `
    <span class="avatar" [style.background]="color()" [style.width.px]="tamano()" [style.height.px]="tamano()"
          [style.font-size.px]="tamano() * 0.4" [attr.title]="nombre()" aria-hidden="true">
      {{ iniciales() }}
    </span>
  `,
  styles: `
    .avatar {
      display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      border-radius: 50%; color: #fff; font-weight: 700; letter-spacing: .02em;
      box-shadow: 0 0 0 3px rgba(255,255,255,.9);
    }
  `,
})
export class AvatarComponent {
  nombre = input<string>('?');
  color = input<string>('#5B4BDB');
  tamano = input<number>(40);

  iniciales = computed(() =>
    (this.nombre() || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join(''),
  );
}
