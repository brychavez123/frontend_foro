import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { NotificacionService } from '../../../core/services/notificacion.service';
import { ToastsComponent } from './toasts.component';

describe('ToastsComponent', () => {
  it('muestra las notificaciones y permite cerrarlas', fakeAsync(() => {
    const fixture = TestBed.createComponent(ToastsComponent);
    const servicio = TestBed.inject(NotificacionService);
    servicio.exito('Guardado', 'Listo');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Guardado');
    (fixture.nativeElement.querySelector('.btn-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.toast-ag').length).toBe(0);
    tick(4000);
  }));

  it('elige un ícono según el tipo', () => {
    const c = TestBed.createComponent(ToastsComponent).componentInstance;
    expect(c.icono('exito')).toContain('check');
    expect(c.icono('error')).toContain('x-octagon');
    expect(c.icono('aviso')).toContain('exclamation');
    expect(c.icono('info')).toContain('info');
    expect(c.icono('otro')).toBe('bi-bell');
  });
});
