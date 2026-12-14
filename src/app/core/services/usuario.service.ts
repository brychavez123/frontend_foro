import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DisponibilidadDto, UsuarioDto } from '../http/api.models';
import { aUsuario } from '../http/mapeadores';
import { Rol, Usuario } from '../models/models';
import { Coleccion } from '../state/coleccion';
import { AuthService } from './auth.service';

export interface CambiosUsuario {
  nombre: string;
  email: string;
  password?: string;
  rol?: Rol;
  fechaNacimiento?: string;
  bio?: string;
  color?: string;
}

/** Consume ms-usuarios: CRUD de usuarios (la lista completa solo la puede ver un ADMIN). */
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly api = `${environment.api.usuarios}/usuarios`;

  private readonly usuarios = new Coleccion<Usuario>();
  readonly usuarios$ = this.usuarios.cambios$;

  get lista(): Usuario[] {
    return this.usuarios.valor;
  }

  obtener(id: number): Usuario | undefined {
    return this.usuarios.buscar(id);
  }

  /** ADMIN: GET /api/usuarios */
  cargar(): Observable<Usuario[]> {
    return this.http.get<UsuarioDto[]>(this.api).pipe(
      map((lista) => lista.map(aUsuario)),
      tap((lista) => this.usuarios.reemplazar(lista)),
    );
  }

  /** Público: GET /api/usuarios/email-disponible */
  emailDisponible(email: string): Observable<boolean> {
    return this.http
      .get<DisponibilidadDto>(`${this.api}/email-disponible`, { params: { email: email.trim().toLowerCase() } })
      .pipe(map((r) => r.disponible));
  }

  /** PUT /api/usuarios/{id} (el propio usuario o un ADMIN). */
  actualizar(id: number, cambios: CambiosUsuario): Observable<Usuario> {
    const cuerpo = { ...cambios, nombre: cambios.nombre.trim(), email: cambios.email.trim().toLowerCase() };
    return this.http.put<UsuarioDto>(`${this.api}/${id}`, cuerpo).pipe(
      map(aUsuario),
      tap((usuario) => {
        if (this.usuarios.buscar(id)) this.usuarios.guardar(usuario);
        this.auth.actualizarSesion(usuario, cambios.password);
      }),
    );
  }

  cambiarRol(id: number, rol: Rol): Observable<Usuario> {
    const usuario = this.usuarios.buscar(id);
    if (!usuario) return throwError(() => new Error(`El usuario ${id} no está cargado`));
    return this.actualizar(id, { nombre: usuario.nombre, email: usuario.email, rol });
  }

  /** ADMIN: DELETE /api/usuarios/{id} (Oracle elimina sus temas y comentarios en cascada). */
  eliminar(id: number): Observable<void> {
    return this.http.delete(`${this.api}/${id}`).pipe(
      tap(() => this.usuarios.eliminar(id)),
      map(() => undefined),
    );
  }
}
