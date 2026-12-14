import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ForoFacade } from '../../core/services/foro.facade';
import { CategoriasComponent } from './categorias.component';
import { facadeFalsa } from '../../../testing/datos-prueba';

describe('CategoriasComponent', () => {
  it('lista las categorías con su cantidad de temas', () => {
    const facade = facadeFalsa();
    facade.categoriasConConteo$.next([{ ...facade.categorias$.value[0], totalTemas: 1 }, { ...facade.categorias$.value[1], totalTemas: 3 }]);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }] });
    const fixture = TestBed.createComponent(CategoriasComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.cat-card').length).toBe(2);
    expect(el.textContent).toContain('1 tema activo');
    expect(el.textContent).toContain('3 temas activos');
  });
});
