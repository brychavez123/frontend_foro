import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

import { Rol, Usuario } from '../models/models';
import { UsuarioService } from './usuario.service';

const CLAVE_SESION = 'agora.sesion';

/** Inicio de sesión, registro y recuperación de contraseña (simulados en el navegador). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usuarioService = inject(UsuarioService);
  private readonly sesion = new BehaviorSubject<Usuario | null>(this.leerSesion());

  /** Observable del usuario conectado (null si no hay sesión). */
  readonly usuario$ = this.sesion.asObservable();
  readonly conectado$ = this.usuario$.pipe(map((u) => u !== null));

  /** Código de recuperación "enviado por correo" (simulado). */
  private codigoRecuperacion: { email: string; codigo: string; expira: number } | null = null;

  constructor() {
    // Si el admin cambia el rol o los datos del usuario conectado, la sesión se refresca.
    this.usuarioService.usuarios$.subscribe((usuarios) => {
      const actual = this.sesion.value;
      if (!actual) return;
      const refrescado = usuarios.find((u) => u.id === actual.id) ?? null;
      if (JSON.stringify(refrescado) !== JSON.stringify(actual)) this.guardarSesion(refrescado);
    });
  }

  get usuario(): Usuario | null {
    return this.sesion.value;
  }

  tieneRol(...roles: Rol[]): boolean {
    return !!this.usuario && roles.includes(this.usuario.rol);
  }

  puedeModerar(): boolean {
    return this.tieneRol('MODERADOR', 'ADMIN');
  }

  esAutorOAdmin(usuarioId: number): boolean {
    return !!this.usuario && (this.usuario.id === usuarioId || this.usuario.rol === 'ADMIN');
  }

  login(email: string, password: string): Usuario | null {
    const usuario = this.usuarioService.buscarPorEmail(email);
    if (!usuario || usuario.password !== password) return null;
    this.guardarSesion(usuario);
    return usuario;
  }

  logout(): void {
    this.guardarSesion(null);
  }

  registrar(datos: { nombre: string; email: string; password: string; fechaNacimiento: string }): Usuario {
    const usuario = this.usuarioService.crear({ ...datos, bio: '' });
    this.guardarSesion(usuario);
    return usuario;
  }

  /** Paso 1: genera un código de 6 dígitos válido por 10 minutos. */
  solicitarRecuperacion(email: string): string | null {
    const usuario = this.usuarioService.buscarPorEmail(email);
    if (!usuario) return null;
    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    this.codigoRecuperacion = { email: usuario.email, codigo, expira: Date.now() + 10 * 60 * 1000 };
    return codigo;
  }

  /** Paso 2: valida el código y cambia la contraseña. */
  restablecerPassword(email: string, codigo: string, nuevaPassword: string): 'ok' | 'codigo' | 'expirado' {
    const solicitud = this.codigoRecuperacion;
    if (!solicitud || solicitud.email !== email.trim().toLowerCase() || solicitud.codigo !== codigo.trim()) {
      return 'codigo';
    }
    if (Date.now() > solicitud.expira) return 'expirado';
    const usuario = this.usuarioService.buscarPorEmail(email)!;
    this.usuarioService.actualizar(usuario.id, { password: nuevaPassword });
    this.codigoRecuperacion = null;
    return 'ok';
  }

  private guardarSesion(usuario: Usuario | null): void {
    this.sesion.next(usuario);
    try {
      if (usuario) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
      else sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      /* sin almacenamiento: la sesión vive solo en memoria */
    }
  }

  private leerSesion(): Usuario | null {
    try {
      const guardada = sessionStorage.getItem(CLAVE_SESION);
      return guardada ? (JSON.parse(guardada) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
