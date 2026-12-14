import { TestBed } from '@angular/core/testing';

import { ModalConfirmarComponent } from './modal-confirmar.component';

describe('ModalConfirmarComponent', () => {
  it('no se muestra cerrado', () => {
    const fixture = TestBed.createComponent(ModalConfirmarComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.modal-ag')).toBeNull();
  });

  it('emite confirmar y cancelar', () => {
    const fixture = TestBed.createComponent(ModalConfirmarComponent);
    fixture.componentRef.setInput('abierto', true);
    fixture.componentRef.setInput('titulo', '¿Eliminar?');
    fixture.componentRef.setInput('textoBoton', 'Sí');
    fixture.detectChanges();
    const confirmar = jasmine.createSpy('confirmar');
    const cancelar = jasmine.createSpy('cancelar');
    fixture.componentInstance.confirmar.subscribe(confirmar);
    fixture.componentInstance.cancelar.subscribe(cancelar);

    const botones: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    botones[1].click();
    botones[0].click();
    (fixture.nativeElement.querySelector('.modal-ag-fondo') as HTMLElement).click();
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(cancelar).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('¿Eliminar?');
  });

  it('usa estilo normal cuando no es peligroso', () => {
    const fixture = TestBed.createComponent(ModalConfirmarComponent);
    fixture.componentRef.setInput('abierto', true);
    fixture.componentRef.setInput('peligro', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.btn-ag')).not.toBeNull();
  });
});
