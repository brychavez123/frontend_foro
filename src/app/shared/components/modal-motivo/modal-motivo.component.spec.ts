import { TestBed } from '@angular/core/testing';

import { ModalMotivoComponent } from './modal-motivo.component';

describe('ModalMotivoComponent', () => {
  function crear() {
    const fixture = TestBed.createComponent(ModalMotivoComponent);
    fixture.componentRef.setInput('abierto', true);
    fixture.componentRef.setInput('resumen', 'Texto del tema');
    fixture.detectChanges();
    return fixture;
  }

  it('no deja enviar un motivo inválido', () => {
    const fixture = crear();
    const confirmar = jasmine.createSpy('confirmar');
    fixture.componentInstance.confirmar.subscribe(confirmar);
    fixture.componentInstance.enviar();
    expect(confirmar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.controls.motivo.touched).toBeTrue();
  });

  it('elige un motivo frecuente y lo envía', () => {
    const fixture = crear();
    const confirmar = jasmine.createSpy('confirmar');
    fixture.componentInstance.confirmar.subscribe(confirmar);
    (fixture.nativeElement.querySelector('.btn-chip') as HTMLButtonElement).click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    expect(confirmar).toHaveBeenCalledWith('Lenguaje ofensivo');
  });

  it('emite cancelar y se limpia al volver a abrir', () => {
    const fixture = crear();
    const cancelar = jasmine.createSpy('cancelar');
    fixture.componentInstance.cancelar.subscribe(cancelar);
    fixture.componentInstance.elegir('Spam o publicidad');
    (fixture.nativeElement.querySelector('.modal-ag-fondo') as HTMLElement).click();
    expect(cancelar).toHaveBeenCalled();
    fixture.componentRef.setInput('abierto', false);
    fixture.detectChanges();
    fixture.componentRef.setInput('abierto', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.motivo.value).toBe('');
  });
});
