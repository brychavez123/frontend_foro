import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { ErrorCampoComponent } from './error-campo.component';

describe('ErrorCampoComponent', () => {
  function mensaje(errores: Record<string, unknown> | null, campo = 'El nombre'): string {
    const fixture = TestBed.createComponent(ErrorCampoComponent);
    const control = new FormControl('x');
    control.setErrors(errores);
    control.markAsTouched();
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('campo', campo);
    fixture.detectChanges();
    return fixture.componentInstance.mensaje();
  }

  it('no muestra nada si el control es válido o no fue tocado', () => {
    const fixture = TestBed.createComponent(ErrorCampoComponent);
    fixture.componentRef.setInput('control', new FormControl('x'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('');
    expect(fixture.componentInstance.mensaje()).toBe('Este campo no es válido');
  });

  it('muestra el mensaje en pantalla cuando hay error', () => {
    const fixture = TestBed.createComponent(ErrorCampoComponent);
    const control = new FormControl('');
    control.setErrors({ required: true });
    control.markAsDirty();
    fixture.componentRef.setInput('control', control);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Este campo es obligatorio');
  });

  it('traduce cada tipo de error', () => {
    expect(mensaje({ required: true })).toBe('El nombre es obligatorio');
    expect(mensaje({ requiredTrue: true })).toContain('aceptar');
    expect(mensaje({ soloEspacios: true })).toContain('solo espacios');
    expect(mensaje({ minlength: { requiredLength: 3 } })).toContain('al menos 3');
    expect(mensaje({ maxlength: { requiredLength: 9 } })).toContain('9 caracteres');
    expect(mensaje({ emailInvalido: true })).toContain('email válido');
    expect(mensaje({ email: true })).toContain('email válido');
    expect(mensaje({ soloLetras: true })).toContain('solo puede contener letras');
    expect(mensaje({ emailEnUso: true })).toContain('ya está registrado');
    expect(mensaje({ emailNoRegistrado: true })).toContain('No existe una cuenta');
    expect(mensaje({ yaExiste: true })).toBe('El nombre ya existe');
    expect(mensaje({ passwordDebil: ['minimo'] })).toContain('reglas de seguridad');
    expect(mensaje({ passwordIncorrecta: true })).toContain('actual no es correcta');
    expect(mensaje({ edadMinima: { requerida: 13 } })).toContain('13 años');
    expect(mensaje({ fechaInvalida: true })).toContain('fecha válida');
    expect(mensaje({ codigo: { largo: 6 } })).toContain('6 dígitos');
    expect(mensaje({ pattern: true })).toContain('formato inválido');
    expect(mensaje({ otro: true })).toBe('El nombre no es válido');
  });
});
