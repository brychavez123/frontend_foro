import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoginResponseDto, MensajeDto, RecuperarResponseDto, UsuarioDto } from '../http/api.models';
import { aUsuario } from '../http/mapeadores';
import { Rol, Usuario } from '../models/models';

const CLAVE_SESION = 'foro.sesion';
const CLAVE_TOKEN = 'foro.token';

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  fechaNacimiento: string;
}

/** Codifica "email:password" en Base64 (UTF-8) para la cabecera HTTP Basic. */
export function codificarBasic(email: string, password: string): string {
  const bytes = new TextEncoder().encode(`${email}:${password}`);
  let binario = '';
  bytes.forEach((b) => (binario += String.fromCharCode(b)));
  return btoa(binario);
}

/** Operación inversa: obtiene la contraseña guardada en el token. */
export function decodificarBasic(token: string): { email: string; password: string } {
  const binario = atob(token);
  const texto = new TextDecoder().decode(Uint8Array.from(binario, (c) => c.charCodeAt(0)));
  const separador = texto.indexOf(':');
  return { email: texto.slice(0, separador), password: texto.slice(separador + 1) };
}

/**
 * Sesión del usuario contra ms-usuarios: login, registro y recuperación de contraseña.
 * La sesión vive en sessionStorage (se borra al cerrar la pestaña).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.api.usuarios}/usuarios`;

  private readonly sesion = new BehaviorSubject<Usuario | null>(this.leer<Usuario>(CLAVE_SESION));
  private tokenActual: string | null = this.leer<string>(CLAVE_TOKEN);

  /** Observable del usuario conectado (null si no hay sesión). */
  readonly usuario$ = this.sesion.asObservable();
  readonly conectado$ = this.usuario$.pipe(map((u) => u !== null));

  get usuario(): Usuario | null {
    return this.sesion.value;
  }

  /** Credenciales en Base64 para el interceptor (null si no hay sesión). */
  get token(): string | null {
    return this.tokenActual;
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

  /** Compara con la contraseña usada al iniciar sesión (validación de "contraseña actual"). */
  passwordCorrecta(password: string): boolean {
    return !!this.tokenActual && decodificarBasic(this.tokenActual).password === password;
  }

  login(email: string, password: string): Observable<Usuario> {
    const emailNormalizado = email.trim().toLowerCase();
    return this.http.post<LoginResponseDto>(`${this.api}/login`, { email: emailNormalizado, password }).pipe(
      map((r) => aUsuario(r.usuario)),
      tap((usuario) => this.guardar(usuario, codificarBasic(emailNormalizado, password))),
    );
  }

  logout(): void {
    this.guardar(null, null);
  }

  registrar(datos: DatosRegistro): Observable<Usuario> {
    const cuerpo = { ...datos, nombre: datos.nombre.trim(), email: datos.email.trim().toLowerCase() };
    return this.http.post<UsuarioDto>(this.api, cuerpo).pipe(switchMap(() => this.login(cuerpo.email, datos.password)));
  }

  /** Paso 1: ms-usuarios genera un código de 6 dígitos (se simula el correo mostrándolo en pantalla). */
  solicitarRecuperacion(email: string): Observable<RecuperarResponseDto> {
    return this.http.post<RecuperarResponseDto>(`${this.api}/recuperar`, { email: email.trim().toLowerCase() });
  }

  /** Paso 2: valida el código y guarda la nueva contraseña. */
  restablecerPassword(email: string, codigo: string, password: string): Observable<string> {
    return this.http
      .post<MensajeDto>(`${this.api}/recuperar/confirmar`, { email: email.trim().toLowerCase(), codigo: codigo.trim(), password })
      .pipe(map((r) => r.mensaje));
  }

  /** Refresca los datos de la sesión después de editar el perfil (y el token si cambió email o contraseña). */
  actualizarSesion(usuario: Usuario, nuevaPassword?: string): void {
    if (!this.usuario || this.usuario.id !== usuario.id || !this.tokenActual) return;
    const password = nuevaPassword ?? decodificarBasic(this.tokenActual).password;
    this.guardar(usuario, codificarBasic(usuario.email, password));
  }

  private guardar(usuario: Usuario | null, token: string | null): void {
    this.tokenActual = token;
    this.sesion.next(usuario);
    try {
      if (usuario && token) {
        sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
        sessionStorage.setItem(CLAVE_TOKEN, JSON.stringify(token));
      } else {
        sessionStorage.removeItem(CLAVE_SESION);
        sessionStorage.removeItem(CLAVE_TOKEN);
      }
    } catch {
      /* sin almacenamiento: la sesión vive solo en memoria */
    }
  }

  private leer<T>(clave: string): T | null {
    try {
      const guardado = sessionStorage.getItem(clave);
      return guardado ? (JSON.parse(guardado) as T) : null;
    } catch {
      return null;
    }
  }
}
