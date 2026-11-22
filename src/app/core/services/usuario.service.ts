import { Injectable } from '@angular/core';

import { USUARIOS_INICIALES } from '../data/datos-iniciales';
import { Rol, Usuario } from '../models/models';
import { Coleccion } from '../state/coleccion';

/** Equivalente en el front a ms-usuarios: CRUD de usuarios sobre un arreglo. */
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly usuarios = new Coleccion<Usuario>('agora.usuarios', USUARIOS_INICIALES);
  readonly usuarios$ = this.usuarios.cambios$;

  get lista(): Usuario[] {
    return this.usuarios.valor;
  }

  obtener(id: number): Usuario | undefined {
    return this.usuarios.buscar(id);
  }

  buscarPorEmail(email: string): Usuario | undefined {
    const normalizado = email.trim().toLowerCase();
    return this.lista.find((u) => u.email.toLowerCase() === normalizado);
  }

  emailDisponible(email: string, exceptoId?: number): boolean {
    const usuario = this.buscarPorEmail(email);
    return !usuario || usuario.id === exceptoId;
  }

  crear(datos: Omit<Usuario, 'id' | 'fechaRegistro' | 'rol' | 'color'> & { rol?: Rol }): Usuario {
    const colores = ['#5B4BDB', '#FF7A59', '#22C3A6', '#E84A8A', '#F5A524', '#3A8DFF'];
    return this.usuarios.agregar({
      ...datos,
      email: datos.email.trim().toLowerCase(),
      nombre: datos.nombre.trim(),
      id: this.usuarios.siguienteId(),
      rol: datos.rol ?? 'USUARIO',
      fechaRegistro: new Date().toISOString(),
      color: colores[Math.floor(Math.random() * colores.length)],
    });
  }

  actualizar(id: number, cambios: Partial<Usuario>): Usuario | undefined {
    return this.usuarios.actualizar(id, cambios);
  }

  eliminar(id: number): void {
    this.usuarios.eliminar(id);
  }

  restablecer(): void {
    this.usuarios.restablecer();
  }
}
