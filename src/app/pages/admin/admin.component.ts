import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { Categoria, ROLES, Rol } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { Validadores } from '../../core/validators/validadores';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { ErrorCampoComponent } from '../../shared/components/error-campo/error-campo.component';
import { ModalConfirmarComponent } from '../../shared/components/modal-confirmar/modal-confirmar.component';

type Pestana = 'usuarios' | 'categorias';

/** Administración (solo ADMIN): usuarios y roles, y CRUD de categorías. */
@Component({
  selector: 'app-admin',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, AvatarComponent, ErrorCampoComponent, ModalConfirmarComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  private readonly facade = inject(ForoFacade);
  private readonly fb = inject(FormBuilder);
  private readonly notificaciones = inject(NotificacionService);
  readonly auth = inject(AuthService);

  readonly roles = ROLES;
  readonly iconos = ['bi-cpu', 'bi-controller', 'bi-trophy', 'bi-music-note-beamed', 'bi-film', 'bi-mortarboard', 'bi-book', 'bi-palette',
    'bi-camera', 'bi-airplane', 'bi-cup-hot', 'bi-heart-pulse', 'bi-globe2', 'bi-briefcase', 'bi-tree', 'bi-car-front'];
  readonly colores = ['#5B4BDB', '#FF7A59', '#22C3A6', '#E84A8A', '#F5A524', '#3A8DFF', '#8B5CF6', '#14B8A6'];

  pestana = signal<Pestana>('usuarios');
  filtroTexto = signal('');
  filtroRol = signal<Rol | 'TODOS'>('TODOS');

  private usuarios = toSignal(this.facade.usuarios$, { initialValue: [] });
  private temas = toSignal(this.facade.temas$, { initialValue: [] });
  categorias = toSignal(this.facade.categoriasConConteo$, { initialValue: [] });

  usuariosFiltrados = computed(() => {
    const q = this.filtroTexto().toLowerCase().trim();
    return this.usuarios()
      .filter((u) => (this.filtroRol() === 'TODOS' || u.rol === this.filtroRol()) && (!q || `${u.nombre} ${u.email}`.toLowerCase().includes(q)))
      .map((u) => ({ ...u, totalTemas: this.temas().filter((t) => t.usuarioId === u.id).length }));
  });

  conteoRoles = computed(() =>
    ROLES.map((r) => ({ ...r, total: this.usuarios().filter((u) => u.rol === r.valor).length })),
  );

  aEliminarUsuario = signal<{ id: number; nombre: string } | null>(null);
  aEliminarCategoria = signal<Categoria | null>(null);
  editandoCategoria = signal<number | null>(null);

  formCategoria = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80), Validadores.noVacio(),
      Validadores.unico((v) => this.facade.nombreCategoriaDisponible(v, this.editandoCategoria() ?? undefined))]],
    descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(255), Validadores.noVacio()]],
    icono: ['bi-book', Validators.required],
    color: ['#5B4BDB', Validators.required],
  });

  // ---------- Usuarios ----------

  cambiarRol(usuarioId: number, rol: Rol): void {
    this.facade.cambiarRol(usuarioId, rol);
    const etiqueta = ROLES.find((r) => r.valor === rol)?.etiqueta;
    this.notificaciones.exito(`El rol se cambió a ${etiqueta}.`, 'Rol actualizado');
  }

  eliminarUsuario(): void {
    const u = this.aEliminarUsuario();
    if (!u) return;
    this.facade.eliminarUsuario(u.id);
    this.notificaciones.exito(`${u.nombre} y sus publicaciones fueron eliminados.`, 'Usuario eliminado');
    this.aEliminarUsuario.set(null);
  }

  // ---------- Categorías ----------

  editarCategoria(c: Categoria): void {
    this.editandoCategoria.set(c.id);
    this.formCategoria.setValue({ nombre: c.nombre, descripcion: c.descripcion, icono: c.icono, color: c.color });
  }

  cancelarEdicion(): void {
    this.editandoCategoria.set(null);
    this.formCategoria.reset();
  }

  guardarCategoria(): void {
    this.formCategoria.controls.nombre.updateValueAndValidity();
    if (this.formCategoria.invalid) {
      this.formCategoria.markAllAsTouched();
      return;
    }
    const datos = this.formCategoria.getRawValue();
    const limpio = { ...datos, nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim() };
    if (this.editandoCategoria()) {
      this.facade.actualizarCategoria(this.editandoCategoria()!, limpio);
      this.notificaciones.exito(`La categoría "${limpio.nombre}" se actualizó.`);
    } else {
      this.facade.crearCategoria(limpio);
      this.notificaciones.exito(`La categoría "${limpio.nombre}" ya está disponible.`, 'Categoría creada');
    }
    this.cancelarEdicion();
  }

  eliminarCategoria(): void {
    const c = this.aEliminarCategoria();
    if (!c) return;
    if (this.facade.eliminarCategoria(c.id)) this.notificaciones.exito(`La categoría "${c.nombre}" fue eliminada.`);
    else this.notificaciones.error('No se puede eliminar una categoría que tiene temas.', 'Categoría en uso');
    this.aEliminarCategoria.set(null);
  }
}
