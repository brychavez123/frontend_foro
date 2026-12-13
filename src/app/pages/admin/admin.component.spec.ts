import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { AdminComponent } from './admin.component';
import { ADMIN, CATEGORIAS, authFalso, facadeFalsa, notificacionesFalsas } from '../../../testing/datos-prueba';

describe('AdminComponent', () => {
  let facade: ReturnType<typeof facadeFalsa>;
  let notificaciones: jasmine.SpyObj<NotificacionService>;
  const errorHttp = (mensaje = 'Error') => throwError(() => new HttpErrorResponse({ status: 409, error: { mensaje } }));

  function crear() {
    facade = facadeFalsa(ADMIN);
    notificaciones = notificacionesFalsas();
    TestBed.configureTestingModule({
      providers: [
        { provide: ForoFacade, useValue: facade },
        { provide: AuthService, useValue: authFalso(ADMIN) },
        { provide: NotificacionService, useValue: notificaciones },
      ],
    });
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('carga los usuarios desde ms-usuarios y los cuenta por rol', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    expect(facade.cargarUsuarios).toHaveBeenCalled();
    expect(c.usuariosFiltrados().length).toBe(3);
    expect(c.usuariosFiltrados().find((u) => u.id === 3)?.totalTemas).toBe(2);
    expect(c.conteoRoles().map((r) => r.total)).toEqual([1, 1, 1]);
    expect(fixture.nativeElement.textContent).toContain('sofia@foro.cl');
  });

  it('filtra usuarios por rol y texto', () => {
    const c = crear().componentInstance;
    c.filtroRol.set('ADMIN');
    expect(c.usuariosFiltrados().map((u) => u.id)).toEqual([1]);
    c.filtroRol.set('TODOS');
    c.filtroTexto.set('camila');
    expect(c.usuariosFiltrados().map((u) => u.id)).toEqual([2]);
  });

  it('cambiar rol y eliminar usuario', () => {
    const c = crear().componentInstance;
    c.cambiarRol(3, 'MODERADOR');
    expect(facade.cambiarRol).toHaveBeenCalledWith(3, 'MODERADOR');
    expect(notificaciones.exito).toHaveBeenCalledWith('El rol se cambió a Moderador.', 'Rol actualizado');

    c.eliminarUsuario();
    expect(facade.eliminarUsuario).not.toHaveBeenCalled();
    c.aEliminarUsuario.set({ id: 3, nombre: 'Sofía' });
    c.eliminarUsuario();
    expect(facade.eliminarUsuario).toHaveBeenCalledWith(3);
    expect(c.aEliminarUsuario()).toBeNull();
  });

  it('errores al administrar usuarios', () => {
    const c = crear().componentInstance;
    facade.cambiarRol.and.returnValue(errorHttp('Sin permisos'));
    facade.eliminarUsuario.and.returnValue(errorHttp());
    c.cambiarRol(3, 'ADMIN');
    c.aEliminarUsuario.set({ id: 3, nombre: 'Sofía' });
    c.eliminarUsuario();
    expect(notificaciones.error).toHaveBeenCalledWith('Sin permisos', 'No se pudo cambiar el rol');
    expect(notificaciones.error).toHaveBeenCalledWith('Error', 'No se pudo eliminar');
  });

  it('crear categoría valida y llama a ms-foro', () => {
    const fixture = crear();
    const c = fixture.componentInstance;
    c.pestana.set('categorias');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Tecnología');

    c.guardarCategoria();
    expect(facade.crearCategoria).not.toHaveBeenCalled();

    c.formCategoria.setValue({ nombre: ' Música ', descripcion: ' Bandas y conciertos ', icono: 'bi-music-note-beamed', color: '#E84A8A' });
    c.guardarCategoria();
    expect(facade.crearCategoria).toHaveBeenCalledWith({ nombre: 'Música', descripcion: 'Bandas y conciertos', icono: 'bi-music-note-beamed', color: '#E84A8A' });
    expect(notificaciones.exito).toHaveBeenCalledWith('La categoría "Música" ya está disponible.', 'Categoría creada');
  });

  it('el nombre de categoría debe ser único', () => {
    const c = crear().componentInstance;
    facade.nombreCategoriaDisponible.and.returnValue(false);
    c.formCategoria.controls.nombre.setValue('Tecnología');
    expect(c.formCategoria.controls.nombre.hasError('yaExiste')).toBeTrue();
  });

  it('editar categoría', () => {
    const c = crear().componentInstance;
    c.editarCategoria(CATEGORIAS[0]);
    expect(c.editandoCategoria()).toBe(1);
    expect(c.formCategoria.value.icono).toBe('bi-cpu');
    c.guardarCategoria();
    expect(facade.actualizarCategoria).toHaveBeenCalledWith(1, jasmine.objectContaining({ nombre: 'Tecnología' }));
    expect(c.editandoCategoria()).toBeNull();
  });

  it('error al guardar categoría mantiene el formulario', () => {
    const c = crear().componentInstance;
    facade.crearCategoria.and.returnValue(errorHttp('Ya existe la categoría'));
    c.formCategoria.setValue({ nombre: 'Música', descripcion: 'Bandas y conciertos', icono: 'bi-book', color: '#5B4BDB' });
    c.guardarCategoria();
    expect(notificaciones.error).toHaveBeenCalledWith('Ya existe la categoría', 'No se pudo guardar la categoría');
    expect(c.formCategoria.value.nombre).toBe('Música');
  });

  it('eliminar categoría (ms-foro rechaza si tiene temas)', () => {
    const c = crear().componentInstance;
    c.eliminarCategoria();
    expect(facade.eliminarCategoria).not.toHaveBeenCalled();
    c.aEliminarCategoria.set(CATEGORIAS[1]);
    c.eliminarCategoria();
    expect(facade.eliminarCategoria).toHaveBeenCalledWith(2);
    expect(notificaciones.exito).toHaveBeenCalled();

    facade.eliminarCategoria.and.returnValue(errorHttp('No se puede eliminar la categoría porque tiene temas asociados'));
    c.aEliminarCategoria.set(CATEGORIAS[0]);
    c.eliminarCategoria();
    expect(notificaciones.error).toHaveBeenCalledWith('No se puede eliminar la categoría porque tiene temas asociados', 'Categoría en uso');
  });
});
