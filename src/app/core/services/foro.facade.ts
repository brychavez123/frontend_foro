import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, defer, forkJoin, map, tap } from 'rxjs';

import { mensajeError } from '../http/errores';
import {
  AccionVista,
  Autor,
  Categoria,
  Comentario,
  ComentarioVista,
  EstadoPublicacion,
  Estadisticas,
  Rol,
  Tema,
  TemaVista,
  TipoAccion,
  TipoContenido,
  Usuario,
} from '../models/models';
import { AuthService } from './auth.service';
import { ForoService } from './foro.service';
import { ModeracionService } from './moderacion.service';
import { NotificacionService } from './notificacion.service';
import { UsuarioService } from './usuario.service';

export type OrdenTemas = 'recientes' | 'populares' | 'comentados';

/**
 * Patrón Facade: los componentes hablan solo con esta clase, que coordina los servicios
 * que consumen los 3 microservicios (UsuarioService y AuthService → ms-usuarios,
 * ForoService → ms-foro, ModeracionService → ms-moderacion).
 * Así las páginas no conocen las URLs ni cómo se relacionan los datos.
 */
@Injectable({ providedIn: 'root' })
export class ForoFacade {
  private readonly usuarios = inject(UsuarioService);
  private readonly foro = inject(ForoService);
  private readonly moderacion = inject(ModeracionService);
  private readonly auth = inject(AuthService);
  private readonly notificaciones = inject(NotificacionService);

  private readonly estadisticas = new BehaviorSubject<Estadisticas | null>(null);

  readonly usuario$ = this.auth.usuario$;
  readonly categorias$ = this.foro.categorias.cambios$;
  readonly usuarios$ = this.usuarios.usuarios$;
  readonly estadisticas$ = this.estadisticas.asObservable();
  readonly resumenModeracion$ = this.moderacion.resumen$;

  /** Temas cargados desde ms-foro, con su categoría completa y del más reciente al más antiguo. */
  readonly temas$: Observable<TemaVista[]> = combineLatest([this.foro.temas.cambios$, this.categorias$]).pipe(
    map(([temas, categorias]) => this.conCategoria(temas, categorias).sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion))),
  );

  readonly temasActivos$ = this.temas$.pipe(map((temas) => temas.filter((t) => t.estado === 'ACTIVO')));

  readonly categoriasConConteo$ = combineLatest([this.categorias$, this.temasActivos$]).pipe(
    map(([categorias, temas]) =>
      categorias.map((c) => ({ ...c, totalTemas: temas.filter((t) => t.categoriaId === c.id).length })),
    ),
  );

  /** Autores con más temas activos (sección "Comunidad" de la portada). */
  readonly autoresDestacados$: Observable<Autor[]> = this.temasActivos$.pipe(
    map((temas) => {
      const conteo = new Map<number, { autor: Autor; total: number }>();
      temas.forEach((t) => {
        const actual = conteo.get(t.autor.id) ?? { autor: t.autor, total: 0 };
        conteo.set(t.autor.id, { ...actual, total: actual.total + 1 });
      });
      return [...conteo.values()].sort((a, b) => b.total - a.total).slice(0, 8).map((x) => x.autor);
    }),
  );

  // ---------- Panel de moderación (ms-moderacion) ----------

  readonly temasModeracion$: Observable<TemaVista[]> = combineLatest([this.moderacion.temas.cambios$, this.categorias$]).pipe(
    map(([temas, categorias]) =>
      temas.map((t) => ({ ...t, categoria: categorias.find((c) => c.nombre === t.categoriaNombre) ?? this.categoriaSimple(t) })),
    ),
  );

  readonly comentariosModeracion$: Observable<ComentarioVista[]> = this.moderacion.comentarios.cambios$.pipe(
    map((comentarios) => comentarios.map((c) => ({ ...c, tema: { id: c.temaId, titulo: c.temaTitulo ?? '' } }))),
  );

  readonly historial$: Observable<AccionVista[]> = combineLatest([
    this.moderacion.acciones.cambios$,
    this.moderacion.temas.cambios$,
    this.moderacion.comentarios.cambios$,
  ]).pipe(
    map(([acciones, temas, comentarios]) =>
      acciones
        .map((a) => {
          const descripcion =
            a.tipoContenido === 'TEMA'
              ? temas.find((t) => t.id === a.contenidoId)?.titulo
              : comentarios.find((c) => c.id === a.contenidoId)?.contenido;
          return {
            ...a,
            moderador: a.moderadorId !== null ? { nombre: a.moderadorNombre } : undefined,
            descripcionContenido: descripcion ?? '(contenido eliminado)',
          };
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    ),
  );

  // ---------- Carga inicial ----------

  /** Carga categorías, temas y estadísticas desde ms-foro (se llama al iniciar la app). */
  inicializar(): void {
    this.refrescar();
  }

  refrescar(): void {
    forkJoin([this.foro.cargarCategorias(), this.foro.cargarTemas(), this.foro.estadisticas()]).subscribe({
      next: ([, , estadisticas]) => this.estadisticas.next(estadisticas),
      error: (e) => this.notificaciones.error(mensajeError(e), 'Sin conexión con ms-foro'),
    });
  }

  // ---------- Consultas ----------

  /** Pide el tema a ms-foro y entrega la versión actualizada cada vez que cambia. */
  tema$(id: number): Observable<TemaVista | undefined> {
    return defer(() => {
      this.foro.cargarTema(id).subscribe({ error: () => undefined });
      return this.temas$.pipe(map((temas) => temas.find((t) => t.id === id)));
    });
  }

  comentariosDeTema$(temaId: number): Observable<ComentarioVista[]> {
    return defer(() => {
      this.foro.cargarComentarios(temaId).subscribe({ error: () => undefined });
      return this.foro.comentarios.cambios$.pipe(
        map((lista) => lista.filter((c) => c.temaId === temaId).sort((a, b) => a.fecha.localeCompare(b.fecha))),
      );
    });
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

  /** Búsqueda en ms-foro (GET /api/temas/buscar?q=). Sin texto devuelve todos los temas activos. */
  buscarEnServidor$(texto: string): Observable<TemaVista[]> {
    const q = texto.trim();
    if (!q) return this.temasActivos$;
    return combineLatest([this.foro.buscar(q), this.categorias$]).pipe(map(([temas, categorias]) => this.conCategoria(temas, categorias)));
  }

  /** Filtro local (sin ir al servidor) sobre una lista ya cargada. */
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

  // ---------- Acciones de usuario (ms-foro) ----------

  get usuarioActual(): Usuario | null {
    return this.auth.usuario;
  }

  publicarTema(titulo: string, contenido: string, categoriaId: number): Observable<Tema> {
    return this.foro.crearTema({ titulo, contenido, categoriaId }).pipe(tap(() => this.actualizarEstadisticas()));
  }

  editarTema(id: number, titulo: string, contenido: string, categoriaId: number): Observable<Tema> {
    return this.foro.actualizarTema(id, { titulo, contenido, categoriaId });
  }

  eliminarTema(id: number): Observable<void> {
    return this.foro.eliminarTema(id).pipe(tap(() => this.actualizarEstadisticas()));
  }

  /** Suma una vista; si falla no se avisa (no es una acción del usuario). */
  registrarVista(id: number): void {
    this.foro.registrarVista(id).subscribe({ error: () => undefined });
  }

  /** Devuelve true si ahora el usuario tiene "me gusta" en el tema. */
  alternarLike(temaId: number): Observable<boolean> {
    return this.foro.alternarLike(temaId).pipe(map((t) => t.likes.includes(this.auth.usuario?.id ?? -1)));
  }

  comentar(temaId: number, contenido: string): Observable<Comentario> {
    return this.foro.comentar(temaId, contenido).pipe(tap(() => this.actualizarEstadisticas()));
  }

  editarComentario(id: number, contenido: string): Observable<Comentario> {
    return this.foro.actualizarComentario(id, contenido);
  }

  eliminarComentario(id: number): Observable<void> {
    return this.foro.eliminarComentario(id).pipe(tap(() => this.actualizarEstadisticas()));
  }

  // ---------- Moderación (ms-moderacion) ----------

  cargarModeracion(): void {
    this.moderacion.cargar().subscribe({
      error: (e) => this.notificaciones.error(mensajeError(e), 'Sin conexión con ms-moderacion'),
    });
  }

  moderar(tipo: TipoContenido, id: number, accion: TipoAccion, motivo?: string): Observable<void> {
    return this.moderacion.moderar(tipo, id, accion, motivo).pipe(
      tap(() => {
        const temaId = tipo === 'COMENTARIO' ? this.foro.comentarios.buscar(id)?.temaId : undefined;
        if (temaId) this.foro.cargarComentarios(temaId).subscribe({ error: () => undefined });
        this.refrescar();
      }),
    );
  }

  eliminarRegistroModeracion(id: number): Observable<void> {
    return this.moderacion.eliminarRegistro(id);
  }

  contarPorEstado(lista: { estado: EstadoPublicacion }[], estado: EstadoPublicacion): number {
    return lista.filter((x) => x.estado === estado).length;
  }

  // ---------- Administración (ms-usuarios y ms-foro) ----------

  cargarUsuarios(): void {
    this.usuarios.cargar().subscribe({
      error: (e) => this.notificaciones.error(mensajeError(e), 'Sin conexión con ms-usuarios'),
    });
  }

  cambiarRol(usuarioId: number, rol: Rol): Observable<Usuario> {
    return this.usuarios.cambiarRol(usuarioId, rol);
  }

  /** Oracle elimina en cascada sus temas y comentarios, por eso se recargan los temas. */
  eliminarUsuario(usuarioId: number): Observable<void> {
    return this.usuarios.eliminar(usuarioId).pipe(tap(() => this.refrescar()));
  }

  crearCategoria(datos: Omit<Categoria, 'id'>): Observable<Categoria> {
    return this.foro.crearCategoria(datos);
  }

  actualizarCategoria(id: number, datos: Omit<Categoria, 'id'>): Observable<Categoria> {
    return this.foro.actualizarCategoria(id, datos);
  }

  eliminarCategoria(id: number): Observable<void> {
    return this.foro.eliminarCategoria(id);
  }

  nombreCategoriaDisponible(nombre: string, exceptoId?: number): boolean {
    return this.foro.nombreCategoriaDisponible(nombre, exceptoId);
  }

  // ---------- Utilidades ----------

  private actualizarEstadisticas(): void {
    this.foro.estadisticas().subscribe({ next: (e) => this.estadisticas.next(e), error: () => undefined });
  }

  private conCategoria(temas: Tema[], categorias: Categoria[]): TemaVista[] {
    return temas.map((t) => ({ ...t, categoria: categorias.find((c) => c.id === t.categoriaId) ?? this.categoriaSimple(t) }));
  }

  private categoriaSimple(t: Tema): Categoria {
    return { id: t.categoriaId, nombre: t.categoriaNombre, descripcion: '', icono: 'bi-chat-dots', color: '#5B4BDB' };
  }

  private normalizar(texto: string): string {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim();
  }
}
