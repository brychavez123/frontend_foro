import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ForoFacade } from '../../core/services/foro.facade';
import { BuscarComponent } from './buscar.component';
import { facadeFalsa } from '../../../testing/datos-prueba';

describe('BuscarComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let router: Router;

  function crear(q = '', ajustar?: () => void) {
    facade = facadeFalsa();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }] });
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    ajustar?.();
    const fixture = TestBed.createComponent(BuscarComponent);
    fixture.componentRef.setInput('q', q);
    fixture.detectChanges();
    return fixture;
  }

  it('busca en ms-foro con el texto de la URL', () => {
    const fixture = crear('teclado');
    expect(facade.buscarEnServidor$).toHaveBeenCalledWith('teclado');
    expect(fixture.componentInstance.texto).toBe('teclado');
    expect(fixture.componentInstance.resultado().length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('2 resultados');
    expect(fixture.nativeElement.textContent).toContain('“teclado”');
  });

  it('filtra por categoría y ordena', () => {
    const fixture = crear();
    fixture.componentInstance.categoria.set(2);
    fixture.componentInstance.orden.set('comentados');
    expect(fixture.componentInstance.resultado().map((t) => t.id)).toEqual([11]);
    expect(facade.ordenar).toHaveBeenCalledWith(jasmine.any(Array), 'comentados');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('1 resultado');
  });

  it('sin resultados (o si falla la API) muestra el estado vacío', () => {
    const fixture = crear('xyz', () => facade.buscarEnServidor$.and.returnValue(throwError(() => new Error('caída'))));
    expect(fixture.componentInstance.resultado()).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('No encontramos temas');
    TestBed.resetTestingModule();
    expect(crear('abc', () => facade.buscarEnServidor$.and.returnValue(of([]))).componentInstance.resultado()).toEqual([]);
  });

  it('aplicar actualiza ?q= en la URL', () => {
    const c = crear().componentInstance;
    c.texto = '  indies ';
    c.aplicar();
    expect(router.navigate).toHaveBeenCalledWith([], { queryParams: { q: 'indies' } });
    c.texto = ' ';
    c.aplicar();
    expect(router.navigate).toHaveBeenCalledWith([], { queryParams: {} });
  });
});
