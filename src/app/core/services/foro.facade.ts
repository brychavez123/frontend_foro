import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';

import {
  AccionVista,
  Categoria,
  ComentarioVista,
  EstadoPublicacion,
  Rol,
  TemaVista,
  TipoAccion,
  TipoContenido,
  Usuario,
} from '../models/models';
import { AuthService } from './auth.service';
import { ForoService } from './foro.service';
import { ModeracionService } from './moderacion.service';
import { UsuarioService } from './usuario.service';

export type OrdenTemas = 'recientes' | 'populares' | 'comentados';

/**
 * Patrón Facade: los componentes hablan solo con esta clase, que coordina
 * UsuarioService, ForoService, ModeracionService y AuthService.
 * Así las páginas no conocen cómo se guardan ni se relacionan los datos.
 */
@Injectable({ providedIn: 'root' })
export class ForoFacade {
  private readonly usuarios = inject(UsuarioService);
  private readonly foro = inject(ForoService);
  private readonly moderacion = inject(ModeracionService);
  private readonly auth = inject(AuthService);

  readonly usuario$ = this.auth.usuario$;
  readonly categorias$ = this.foro.categorias.cambios$;
  readonly usuarios$ = this.usuarios.usuarios$;

  /** Todos los temas enriquecidos con autor, categoría y número de comentarios activos. */
  readonly temas$: Observable<TemaVista[]> = combineLatest([
    this.foro.temas.cambios$,
    this.foro.comentarios.cambios$,
    this.usuarios.usuarios$,
    this.foro.categorias.cambios$,
  ]).pipe(
    map(([temas, comentarios, usuarios, categorias]) =>
      temas
        .map((tema) => ({
          ...tema,
          autor: usuarios.find((u) => u.id === tema.usuarioId),
          categoria: categorias.find((c) => c.id === tema.categoriaId),
          totalComentarios: comentarios.filter((c) => c.temaId === tema.id && c.estado === 'ACTIVO').length,
        }))
        .sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion)),
    ),
  );

  readonly temasActivos$ = this.temas$.pipe(map((temas) => temas.filter((t) => t.estado === 'ACTIVO')));

  readonly comentarios$: Observable<ComentarioVista[]> = combineLatest([
    this.foro.comentarios.cambios$,
    this.usuarios.usuarios$,
    this.foro.temas.cambios$,
  ]).pipe(
    map(([comentarios, usuarios, temas]) =>
      comentarios
        .map((c) => ({ ...c, autor: usuarios.find((u) => u.id === c.usuarioId), tema: temas.find((t) => t.id === c.temaId) }))
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    ),
  );

  readonly historial$: Observable<AccionVista[]> = combineLatest([
    this.moderacion.acciones.cambios$,
    this.usuarios.usuarios$,
    this.foro.temas.cambios$,
    this.foro.comentarios.cambios$,
  ]).pipe(
    map(([acciones, usuarios, temas, comentarios]) =>
      acciones
        .map((a) => {
          const descripcion =
            a.tipoContenido === 'TEMA'
              ? temas.find((t) => t.id === a.contenidoId)?.titulo
              : comentarios.find((c) => c.id === a.contenidoId)?.contenido;
          return {
            ...a,
            moderador: usuarios.find((u) => u.id === a.moderadorId),
            descripcionContenido: descripcion ?? '(contenido eliminado)',
          };
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    ),
  );

  readonly estadisticas$ = combineLatest([this.temasActivos$, this.foro.comentarios.cambios$, this.usuarios$]).pipe(
    map(([temas, comentarios, usuarios]) => ({
      temas: temas.length,
      comentarios: comentarios.filter((c) => c.estado === 'ACTIVO').length,
      usuarios: usuarios.length,
    })),
  );

  // ---------- Consultas ----------

  tema$(id: number): Observable<TemaVista | undefined> {
    return this.temas$.pipe(map((temas) => temas.find((t) => t.id === id)));
  }

  comentariosDeTema$(temaId: number): Observable<ComentarioVista[]> {
    return this.comentarios$.pipe(
      map((lista) => lista.filter((c) => c.temaId === temaId).sort((a, b) => a.fecha.localeCompare(b.fecha))),
    );
  }

  temasDeCategoria$(categoriaId: number): Observable<TemaVista[]> {
    return this.temasActivos$.pipe(map((temas) => temas.filter((t) => t.categoriaId === categoriaId)));
  }

  temasDeUsuario$(usuarioId: number): Observable<TemaVista[]> {
    return this.temas$.pipe(map((temas) => temas.filter((t) => t.usuarioId === usuarioId)));
  }

  categoria$(id: number): Observable<Categoria | undefined> {
    return this.categorias$.pipe(map((lista) => lista.find((c) => c.id === id)));
  }

  categoriasConConteo$ = combineLatest([this.categorias$, this.temasActivos$]).pipe(
    map(([categorias, temas]) =>
      categorias.map((c) => ({ ...c, totalTemas: temas.filter((t) => t.categoriaId === c.id).length })),
    ),
  );

  buscar(temas: TemaVista[], texto: string, orden: OrdenTemas = 'recientes'): TemaVista[] {
    const q = this.normalizar(texto);
    const filtrados = q
      ? temas.filter((t) => this.normalizar(`${t.titulo} ${t.contenido} ${t.categoria?.nombre ?? ''}`).includes(q))
      : [...temas];
    return this.ordenar(filtrados, orden);
  }

  ordenar(temas: TemaVista[], orden: OrdenTemas): TemaVista[] {
    const copia = [...temas];
    if (orden === 'populares') return copia.sort((a, b) => b.likes.length - a.likes.length || b.vistas - a.vistas);
    if (orden === 'comentados') return copia.sort((a, b) => b.totalComentarios - a.totalComentarios);
    return copia.sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion));
  }

  // ---------- Acciones de usuario ----------

  get usuarioActual(): Usuario | null {
    return this.auth.usuario;
  }

  publicarTema(titulo: string, contenido: string, categoriaId: number) {
    return this.foro.crearTema({ titulo, contenido, categoriaId, usuarioId: this.auth.usuario!.id });
  }

  editarTema(id: number, titulo: string, contenido: string, categoriaId: number): void {
    this.foro.actualizarTema(id, { titulo: titulo.trim(), contenido: contenido.trim(), categoriaId });
  }

  eliminarTema(id: number): void {
    this.foro.eliminarTema(id);
  }

  registrarVista(id: number): void {
    this.foro.registrarVista(id);
  }

  alternarLike(temaId: number): boolean {
    return this.foro.alternarLike(temaId, this.auth.usuario!.id);
  }

  comentar(temaId: number, contenido: string) {
    return this.foro.comentar(temaId, this.auth.usuario!.id, contenido);
  }

  editarComentario(id: number, contenido: string): void {
    this.foro.actualizarComentario(id, contenido);
  }

  eliminarComentario(id: number): void {
    this.foro.eliminarComentario(id);
  }

  // ---------- Moderación ----------

  moderar(tipo: TipoContenido, id: number, accion: TipoAccion, motivo?: string): string | null {
    return this.moderacion.moderar(tipo, id, accion, this.auth.usuario!.id, motivo);
  }

  eliminarRegistroModeracion(id: number): void {
    this.moderacion.eliminarRegistro(id);
  }

  contarPorEstado(lista: { estado: EstadoPublicacion }[], estado: EstadoPublicacion): number {
    return lista.filter((x) => x.estado === estado).length;
  }

  // ---------- Administración ----------

  cambiarRol(usuarioId: number, rol: Rol): void {
    this.usuarios.actualizar(usuarioId, { rol });
  }

  eliminarUsuario(usuarioId: number): void {
    this.foro.eliminarContenidoDeUsuario(usuarioId);
    this.usuarios.eliminar(usuarioId);
  }

  crearCategoria(datos: Omit<Categoria, 'id'>) {
    return this.foro.crearCategoria(datos);
  }

  actualizarCategoria(id: number, datos: Partial<Categoria>): void {
    this.foro.actualizarCategoria(id, datos);
  }

  eliminarCategoria(id: number): boolean {
    return this.foro.eliminarCategoria(id);
  }

  nombreCategoriaDisponible(nombre: string, exceptoId?: number): boolean {
    return this.foro.nombreCategoriaDisponible(nombre, exceptoId);
  }

  /** Vuelve a los datos de ejemplo (útil para la presentación). */
  restablecerDemo(): void {
    this.usuarios.restablecer();
    this.foro.restablecer();
    this.moderacion.restablecer();
    this.auth.logout();
  }

  private normalizar(texto: string): string {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim();
  }
}
