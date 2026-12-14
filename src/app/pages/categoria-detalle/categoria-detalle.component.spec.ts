import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { ForoFacade } from '../../core/services/foro.facade';
import { CategoriaDetalleComponent } from './categoria-detalle.component';
import { SOFIA, facadeFalsa } from '../../../testing/datos-prueba';

describe('CategoriaDetalleComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;

  function crear(id: string, ajustar?: () => void) {
    facade = facadeFalsa(SOFIA);
    ajustar?.();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }] });
    const fixture = TestBed.createComponent(CategoriaDetalleComponent);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra la categoría y sus temas, con filtro y orden', () => {
    const fixture = crear('1');
    expect(facade.categoria$).toHaveBeenCalledWith(1);
    expect(facade.temasDeCategoria$).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Tecnología');
    expect(fixture.nativeElement.textContent).toContain('Nuevo tema aquí');
    fixture.componentInstance.filtro.set('indies');
    fixture.componentInstance.orden.set('populares');
    expect(fixture.componentInstance.resultado().length).toBe(2);
    expect(facade.buscar).toHaveBeenCalledWith(jasmine.any(Array), 'indies', 'populares');
  });

  it('categoría sin temas', () => {
    const fixture = crear('1', () => facade.temasDeCategoria$.and.returnValue(of([])));
    expect(fixture.nativeElement.textContent).toContain('Aún no hay temas aquí');
  });

  it('categoría inexistente', () => {
    const fixture = crear('99');
    expect(fixture.nativeElement.textContent).toContain('Categoría no encontrada');
  });
});
