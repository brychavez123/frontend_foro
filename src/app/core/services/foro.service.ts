import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CategoriaDto, ComentarioDto, EstadisticasDto, TemaDto } from '../http/api.models';
import { aCategoria, aComentario, aEstadisticas, aTema } from '../http/mapeadores';
import { Categoria, Comentario, EstadoPublicacion, Estadisticas, Tema, TipoContenido } from '../models/models';
import { Coleccion } from '../state/coleccion';

export interface DatosTema {
  titulo: string;
  contenido: string;
  categoriaId: number;
}

/** Consume ms-foro: categorías, temas, búsqueda, comentarios, vistas y "me gusta". */
@Injectable({ providedIn: 'root' })
export class ForoService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.api.foro;

  readonly categorias = new Coleccion<Categoria>();
  readonly temas = new Coleccion<Tema>();
  readonly comentarios = new Coleccion<Comentario>();

  // ---------- Categorías ----------

  cargarCategorias(): Observable<Categoria[]> {
    return this.http.get<CategoriaDto[]>(`${this.api}/categorias`).pipe(
      map((lista) => lista.map(aCategoria)),
      tap((lista) => this.categorias.reemplazar(lista)),
    );
  }

  crearCategoria(datos: Omit<Categoria, 'id'>): Observable<Categoria> {
    return this.http.post<CategoriaDto>(`${this.api}/categorias`, datos).pipe(
      map(aCategoria),
      tap((c) => this.categorias.guardar(c)),
    );
  }

  actualizarCategoria(id: number, datos: Omit<Categoria, 'id'>): Observable<Categoria> {
    return this.http.put<CategoriaDto>(`${this.api}/categorias/${id}`, datos).pipe(
      map(aCategoria),
      tap((c) => this.categorias.guardar(c)),
    );
  }

  /** ms-foro responde 409 si la categoría tiene temas. */
  eliminarCategoria(id: number): Observable<void> {
    return this.http.delete(`${this.api}/categorias/${id}`).pipe(
      tap(() => this.categorias.eliminar(id)),
      map(() => undefined),
    );
  }

  nombreCategoriaDisponible(nombre: string, exceptoId?: number): boolean {
    const normalizado = nombre.trim().toLowerCase();
    return !this.categorias.valor.some((c) => c.nombre.toLowerCase() === normalizado && c.id !== exceptoId);
  }

  // ---------- Temas ----------

  /** Temas activos (públicos). */
  cargarTemas(): Observable<Tema[]> {
    return this.http.get<TemaDto[]>(`${this.api}/temas`).pipe(
      map((lista) => lista.map(aTema)),
      tap((lista) => this.temas.reemplazar(lista)),
    );
  }

  /** Un tema por id (ADMIN y MODERADOR pueden ver también los baneados). */
  cargarTema(id: number): Observable<Tema> {
    return this.http.get<TemaDto>(`${this.api}/temas/${id}`).pipe(
      map(aTema),
      tap((t) => this.temas.guardar(t)),
    );
  }

  /** Búsqueda en el servidor por título o contenido. */
  buscar(texto: string): Observable<Tema[]> {
    return this.http
      .get<TemaDto[]>(`${this.api}/temas/buscar`, { params: { q: texto.trim() } })
      .pipe(map((lista) => lista.map(aTema)));
  }

  crearTema(datos: DatosTema): Observable<Tema> {
    return this.http.post<TemaDto>(`${this.api}/temas`, this.limpiar(datos)).pipe(
      map(aTema),
      tap((t) => this.temas.guardar(t)),
    );
  }

  actualizarTema(id: number, datos: DatosTema): Observable<Tema> {
    return this.http.put<TemaDto>(`${this.api}/temas/${id}`, this.limpiar(datos)).pipe(
      map(aTema),
      tap((t) => this.temas.guardar(t)),
    );
  }

  eliminarTema(id: number): Observable<void> {
    return this.http.delete(`${this.api}/temas/${id}`).pipe(
      tap(() => {
        this.comentarios.eliminarDonde((c) => c.temaId === id);
        this.temas.eliminar(id);
      }),
      map(() => undefined),
    );
  }

  registrarVista(id: number): Observable<Tema> {
    return this.http.post<TemaDto>(`${this.api}/temas/${id}/vistas`, {}).pipe(
      map(aTema),
      tap((t) => this.temas.guardar(t)),
    );
  }

  /** Marca o quita "me gusta" (toggle en el servidor). */
  alternarLike(id: number): Observable<Tema> {
    return this.http.put<TemaDto>(`${this.api}/temas/${id}/like`, {}).pipe(
      map(aTema),
      tap((t) => this.temas.guardar(t)),
    );
  }

  estadisticas(): Observable<Estadisticas> {
    return this.http.get<EstadisticasDto>(`${this.api}/estadisticas`).pipe(map(aEstadisticas));
  }

  // ---------- Comentarios ----------

  cargarComentarios(temaId: number): Observable<Comentario[]> {
    return this.http.get<ComentarioDto[]>(`${this.api}/temas/${temaId}/comentarios`).pipe(
      map((lista) => lista.map(aComentario)),
      tap((lista) => this.comentarios.reemplazarDonde((c) => c.temaId === temaId, lista)),
    );
  }

  comentar(temaId: number, contenido: string): Observable<Comentario> {
    return this.http.post<ComentarioDto>(`${this.api}/temas/${temaId}/comentarios`, { contenido: contenido.trim() }).pipe(
      map(aComentario),
      tap((c) => {
        this.comentarios.guardar(c);
        this.sumarComentarios(temaId, 1);
      }),
    );
  }

  actualizarComentario(id: number, contenido: string): Observable<Comentario> {
    return this.http.put<ComentarioDto>(`${this.api}/comentarios/${id}`, { contenido: contenido.trim() }).pipe(
      map(aComentario),
      tap((c) => this.comentarios.guardar(c)),
    );
  }

  eliminarComentario(id: number): Observable<void> {
    const comentario = this.comentarios.buscar(id);
    return this.http.delete(`${this.api}/comentarios/${id}`).pipe(
      tap(() => {
        this.comentarios.eliminar(id);
        if (comentario?.estado === 'ACTIVO') this.sumarComentarios(comentario.temaId, -1);
      }),
      map(() => undefined),
    );
  }

  /** Refleja en pantalla un baneo o desbaneo hecho en ms-moderacion. */
  marcarEstado(tipo: TipoContenido, id: number, estado: EstadoPublicacion, motivo?: string): void {
    const cambios = { estado, motivoBaneo: estado === 'BANEADO' ? motivo : undefined };
    if (tipo === 'TEMA') this.temas.actualizar(id, cambios);
    else this.comentarios.actualizar(id, cambios);
  }

  private sumarComentarios(temaId: number, delta: number): void {
    const tema = this.temas.buscar(temaId);
    if (tema) this.temas.actualizar(temaId, { totalComentarios: Math.max(0, tema.totalComentarios + delta) });
  }

  private limpiar(datos: DatosTema): DatosTema {
    return { titulo: datos.titulo.trim(), contenido: datos.contenido.trim(), categoriaId: Number(datos.categoriaId) };
  }
}
