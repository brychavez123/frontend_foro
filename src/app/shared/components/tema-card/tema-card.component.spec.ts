import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TemaCardComponent } from './tema-card.component';
import { tema } from '../../../../testing/datos-prueba';

describe('TemaCardComponent', () => {
  function crear(compacto = false, datos = tema()) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TemaCardComponent);
    fixture.componentRef.setInput('tema', datos);
    fixture.componentRef.setInput('compacto', compacto);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra título, categoría, autor y contadores', () => {
    const el = crear();
    expect(el.querySelector('h3')?.textContent).toContain('teclado');
    expect(el.textContent).toContain('Tecnología');
    expect(el.textContent).toContain('Sofía Rojas');
    expect(el.querySelector('.resumen')).not.toBeNull();
  });

  it('modo compacto oculta el resumen y marca los baneados', () => {
    const el = crear(true, tema({ estado: 'BANEADO' }));
    expect(el.querySelector('.resumen')).toBeNull();
    expect(el.querySelector('.badge-baneado')).not.toBeNull();
  });
});
