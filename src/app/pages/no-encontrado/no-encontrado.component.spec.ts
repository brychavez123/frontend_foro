import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NoEncontradoComponent } from './no-encontrado.component';

describe('NoEncontradoComponent', () => {
  it('muestra la página 404 con enlaces de regreso', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NoEncontradoComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Esta conversación no existe');
    expect(fixture.nativeElement.querySelectorAll('a').length).toBe(2);
  });
});
