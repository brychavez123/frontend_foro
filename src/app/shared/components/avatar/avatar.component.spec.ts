import { TestBed } from '@angular/core/testing';

import { AvatarComponent } from './avatar.component';

describe('AvatarComponent', () => {
  function crear(nombre: string, color = '#FF0000', tamano = 50) {
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('nombre', nombre);
    fixture.componentRef.setInput('color', color);
    fixture.componentRef.setInput('tamano', tamano);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra las iniciales (máximo 2) con el color indicado', () => {
    const fixture = crear('sofía andrea rojas');
    const span: HTMLElement = fixture.nativeElement.querySelector('.avatar');
    expect(span.textContent?.trim()).toBe('SA');
    expect(span.style.background).toContain('rgb(255, 0, 0)');
    expect(span.style.width).toBe('50px');
  });

  it('usa "?" si no hay nombre', () => {
    expect(crear('').componentInstance.iniciales()).toBe('?');
  });
});
