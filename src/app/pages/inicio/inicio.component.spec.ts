import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { ForoFacade } from '../../core/services/foro.facade';
import { InicioComponent } from './inicio.component';
import { facadeFalsa } from '../../../testing/datos-prueba';

describe('InicioComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let router: Router;

  function crear() {
    facade = facadeFalsa();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }] });
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(InicioComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra estadísticas, categorías, temas recientes y tendencias', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.textContent).toContain('miembros');
    expect(el.textContent).toContain('Videojuegos');
    expect(el.querySelectorAll('app-tema-card').length).toBeGreaterThan(0);
    expect(el.textContent).toContain('Tendencias');
    expect(facade.ordenar).toHaveBeenCalledWith(jasmine.any(Array), 'populares');
  });

  it('buscar navega a /buscar con o sin texto', () => {
    const c = crear().componentInstance;
    c.busqueda = ' indies ';
    c.buscar();
    expect(router.navigate).toHaveBeenCalledWith(['/buscar'], { queryParams: { q: 'indies' } });
    c.busqueda = '';
    c.buscar();
    expect(router.navigate).toHaveBeenCalledWith(['/buscar'], { queryParams: {} });
  });
});
