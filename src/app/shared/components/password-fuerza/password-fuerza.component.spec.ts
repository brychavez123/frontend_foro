import { TestBed } from '@angular/core/testing';

import { PasswordFuerzaComponent } from './password-fuerza.component';

describe('PasswordFuerzaComponent', () => {
  function crear(password: string) {
    const fixture = TestBed.createComponent(PasswordFuerzaComponent);
    fixture.componentRef.setInput('password', password);
    fixture.detectChanges();
    return fixture;
  }

  it('sin escribir muestra todas las reglas pendientes', () => {
    const fixture = crear('');
    expect(fixture.componentInstance.etiqueta()).toBe('Sin escribir');
    expect(fixture.nativeElement.querySelectorAll('li.ok').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(7);
  });

  it('una contraseña segura cumple las 7 reglas', () => {
    const fixture = crear('Clave123!');
    expect(fixture.componentInstance.etiqueta()).toBe('Excelente');
    expect(fixture.nativeElement.querySelectorAll('li.ok').length).toBe(7);
  });
});
