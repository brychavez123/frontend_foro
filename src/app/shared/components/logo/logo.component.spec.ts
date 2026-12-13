import { TestBed } from '@angular/core/testing';

import { LogoComponent } from './logo.component';

describe('LogoComponent', () => {
  it('muestra el nombre de la marca por defecto', () => {
    const fixture = TestBed.createComponent(LogoComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Bralomeo');
    expect(fixture.nativeElement.querySelector('svg').getAttribute('width')).toBe('36');
  });

  it('puede mostrarse solo el ícono, en versión clara', () => {
    const fixture = TestBed.createComponent(LogoComponent);
    fixture.componentRef.setInput('conTexto', false);
    fixture.componentRef.setInput('claro', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.logo-texto')).toBeNull();
  });
});
