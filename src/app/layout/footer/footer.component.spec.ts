import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { FooterComponent } from './footer.component';
import { facadeFalsa, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('FooterComponent', () => {
  it('muestra el año y vuelve a cargar los datos del servidor', () => {
    const facade = facadeFalsa();
    const notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }, { provide: NotificacionService, useValue: notificaciones }],
    });
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(String(new Date().getFullYear()));
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(facade.refrescar).toHaveBeenCalled();
    expect(notificaciones.info).toHaveBeenCalled();
  });
});
