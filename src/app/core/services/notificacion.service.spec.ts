import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { Notificacion, NotificacionService } from './notificacion.service';

describe('NotificacionService', () => {
  let servicio: NotificacionService;
  let lista: Notificacion[];

  beforeEach(() => {
    servicio = TestBed.inject(NotificacionService);
    servicio.notificaciones$.subscribe((n) => (lista = n));
  });

  it('muestra los 4 tipos de aviso con títulos por defecto', fakeAsync(() => {
    servicio.exito('a');
    servicio.error('b');
    servicio.info('c');
    servicio.aviso('d');
    expect(lista.map((n) => n.tipo)).toEqual(['exito', 'error', 'info', 'aviso']);
    expect(lista[0].titulo).toBe('¡Listo!');
    tick(5000);
    expect(lista.length).toBe(0);
  }));

  it('permite cerrar una notificación', fakeAsync(() => {
    servicio.exito('mensaje', 'Título');
    servicio.cerrar(lista[0].id);
    expect(lista.length).toBe(0);
    tick(3500);
  }));
});
