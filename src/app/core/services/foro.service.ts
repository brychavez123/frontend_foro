import { Injectable } from '@angular/core';

import { CATEGORIAS_INICIALES, COMENTARIOS_INICIALES, TEMAS_INICIALES } from '../data/datos-iniciales';
import { Categoria, Comentario, Tema } from '../models/models';
import { Coleccion } from '../state/coleccion';

/** Equivalente en el front a ms-foro: categorías, temas y comentarios en arreglos. */
@Injectable({ providedIn: 'root' })
export class ForoService {
  readonly categorias = new Coleccion<Categoria>('agora.categorias', CATEGORIAS_INICIALES);
  readonly temas = new Coleccion<Tema>('agora.temas', TEMAS_INICIALES);
  readonly comentarios = new Coleccion<Comentario>('agora.comentarios', COMENTARIOS_INICIALES);

  // ---------- Categorías ----------
  crearCategoria(datos: Omit<Categoria, 'id'>): Categoria {
    return this.categorias.agregar({ ...datos, id: this.categorias.siguienteId() });
  }

  actualizarCategoria(id: number, datos: Partial<Categoria>): void {
    this.categorias.actualizar(id, datos);
  }

  /** Igual que en ms-foro: no se puede eliminar una categoría que tiene temas. */
  eliminarCategoria(id: number): boolean {
    if (this.temas.valor.some((t) => t.categoriaId === id)) return false;
    this.categorias.eliminar(id);
    return true;
  }

  nombreCategoriaDisponible(nombre: string, exceptoId?: number): boolean {
    const normalizado = nombre.trim().toLowerCase();
    return !this.categorias.valor.some((c) => c.nombre.toLowerCase() === normalizado && c.id !== exceptoId);
  }

  // ---------- Temas ----------
  crearTema(datos: Pick<Tema, 'titulo' | 'contenido' | 'categoriaId' | 'usuarioId'>): Tema {
    return this.temas.agregar({
      ...datos,
      titulo: datos.titulo.trim(),
      contenido: datos.contenido.trim(),
      id: this.temas.siguienteId(),
      fechaCreacion: new Date().toISOString(),
      estado: 'ACTIVO',
      vistas: 0,
      likes: [],
    });
  }

  actualizarTema(id: number, datos: Partial<Tema>): void {
    this.temas.actualizar(id, datos);
  }

  eliminarTema(id: number): void {
    this.comentarios.eliminarDonde((c) => c.temaId === id);
    this.temas.eliminar(id);
  }

  registrarVista(id: number): void {
    const tema = this.temas.buscar(id);
    if (tema) this.temas.actualizar(id, { vistas: tema.vistas + 1 });
  }

  alternarLike(temaId: number, usuarioId: number): boolean {
    const tema = this.temas.buscar(temaId);
    if (!tema) return false;
    const yaLeGusta = tema.likes.includes(usuarioId);
    this.temas.actualizar(temaId, {
      likes: yaLeGusta ? tema.likes.filter((id) => id !== usuarioId) : [...tema.likes, usuarioId],
    });
    return !yaLeGusta;
  }

  // ---------- Comentarios ----------
  comentar(temaId: number, usuarioId: number, contenido: string): Comentario {
    return this.comentarios.agregar({
      id: this.comentarios.siguienteId(),
      temaId,
      usuarioId,
      contenido: contenido.trim(),
      fecha: new Date().toISOString(),
      estado: 'ACTIVO',
    });
  }

  actualizarComentario(id: number, contenido: string): void {
    this.comentarios.actualizar(id, { contenido: contenido.trim() });
  }

  eliminarComentario(id: number): void {
    this.comentarios.eliminar(id);
  }

  /** Al eliminar un usuario se eliminan sus publicaciones (ON DELETE CASCADE en Oracle). */
  eliminarContenidoDeUsuario(usuarioId: number): void {
    const temasDelUsuario = this.temas.valor.filter((t) => t.usuarioId === usuarioId).map((t) => t.id);
    this.comentarios.eliminarDonde((c) => c.usuarioId === usuarioId || temasDelUsuario.includes(c.temaId));
    this.temas.eliminarDonde((t) => t.usuarioId === usuarioId);
  }

  restablecer(): void {
    this.categorias.restablecer();
    this.temas.restablecer();
    this.comentarios.restablecer();
  }
}
