import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';
import { ForoFacade } from './core/services/foro.facade';
import { authFalso, facadeFalsa } from '../testing/datos-prueba';

describe('AppComponent', () => {
  it('arma el layout y carga los datos iniciales desde los microservicios', () => {
    const facade = facadeFalsa();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ForoFacade, useValue: facade }, { provide: AuthService, useValue: authFalso() }],
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-navbar')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
    expect(el.querySelector('app-toasts')).not.toBeNull();
    expect(facade.inicializar).toHaveBeenCalled();
  });
});
