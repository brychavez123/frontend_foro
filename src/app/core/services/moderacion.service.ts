import { Injectable, inject } from '@angular/core';

import { ACCIONES_INICIALES } from '../data/datos-iniciales';
import { AccionModeracion, TipoAccion, TipoContenido } from '../models/models';
import { Coleccion } from '../state/coleccion';
import { ForoService } from './foro.service';

/** Equivalente en el front a ms-moderacion: banear / desbanear y registrar el historial. */
@Injectable({ providedIn: 'root' })
export class ModeracionService {
  private readonly foro = inject(ForoService);
  readonly acciones = new Coleccion<AccionModeracion>('agora.moderacion', ACCIONES_INICIALES);

  /** Devuelve un mensaje de error o null si la acción se aplicó. */
  moderar(tipo: TipoContenido, id: number, accion: TipoAccion, moderadorId: number, motivo?: string): string | null {
    const coleccion = tipo === 'TEMA' ? this.foro.temas : this.foro.comentarios;
    const contenido = coleccion.buscar(id);
    if (!contenido) return 'El contenido ya no existe';

    if (accion === 'BANEAR') {
      if (contenido.estado === 'BANEADO') return 'El contenido ya está baneado';
      if (!motivo?.trim()) return 'Debes indicar el motivo del baneo';
      coleccion.actualizar(id, { estado: 'BANEADO', motivoBaneo: motivo.trim() });
    } else {
      if (contenido.estado === 'ACTIVO') return 'El contenido no está baneado';
      coleccion.actualizar(id, { estado: 'ACTIVO', motivoBaneo: undefined });
    }

    this.acciones.agregar({
      id: this.acciones.siguienteId(),
      tipoContenido: tipo,
      contenidoId: id,
      accion,
      motivo: motivo?.trim() || undefined,
      moderadorId,
      fecha: new Date().toISOString(),
    });
    return null;
  }

  eliminarRegistro(id: number): void {
    this.acciones.eliminar(id);
  }

  restablecer(): void {
    this.acciones.restablecer();
  }
}
