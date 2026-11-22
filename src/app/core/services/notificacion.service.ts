import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type TipoNotificacion = 'exito' | 'error' | 'info' | 'aviso';

export interface Notificacion {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
}

/** Toasts de la aplicación. Singleton (providedIn: 'root') + Observer. */
@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private contador = 0;
  private readonly lista = new BehaviorSubject<Notificacion[]>([]);
  readonly notificaciones$ = this.lista.asObservable();

  exito(mensaje: string, titulo = '¡Listo!'): void {
    this.mostrar('exito', titulo, mensaje);
  }

  error(mensaje: string, titulo = 'Ups…'): void {
    this.mostrar('error', titulo, mensaje);
  }

  info(mensaje: string, titulo = 'Información', duracion = 5000): void {
    this.mostrar('info', titulo, mensaje, duracion);
  }

  aviso(mensaje: string, titulo = 'Atención'): void {
    this.mostrar('aviso', titulo, mensaje);
  }

  cerrar(id: number): void {
    this.lista.next(this.lista.value.filter((n) => n.id !== id));
  }

  private mostrar(tipo: TipoNotificacion, titulo: string, mensaje: string, duracion = 3500): void {
    const notificacion: Notificacion = { id: ++this.contador, tipo, titulo, mensaje };
    this.lista.next([...this.lista.value, notificacion]);
    setTimeout(() => this.cerrar(notificacion.id), duracion);
  }
}
