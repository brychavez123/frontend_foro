import { TestBed } from '@angular/core/testing';

import { EstadoVacioComponent } from './estado-vacio.component';

describe('EstadoVacioComponent', () => {
  it('muestra título, mensaje e icono', () => {
    const fixture = TestBed.createComponent(EstadoVacioComponent);
    fixture.componentRef.setInput('titulo', 'Sin temas');
    fixture.componentRef.setInput('mensaje', 'Publica el primero');
    fixture.componentRef.setInput('icono', 'bi-search');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toContain('Sin temas');
    expect(el.textContent).toContain('Publica el primero');
    expect(el.querySelector('i')?.classList).toContain('bi-search');
  });
});
