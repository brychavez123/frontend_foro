import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, map, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AccionModeracionDto, ContenidoModeradoDto, ResumenModeracionDto } from '../http/api.models';
import { aAccion, aComentarioModerado, aResumen, aTemaModerado } from '../http/mapeadores';
import { AccionModeracion, Comentario, ResumenModeracion, Tema, TipoAccion, TipoContenido } from '../models/models';
import { Coleccion } from '../state/coleccion';
import { ForoService } from './foro.service';

/** Consume ms-moderacion: banear y desbanear temas o comentarios, indicadores e historial. */
@Injectable({ providedIn: 'root' })
export class ModeracionService {
  private readonly http = inject(HttpClient);
  private readonly foro = inject(ForoService);
  private readonly api = `${environment.api.moderacion}/moderacion`;

  readonly temas = new Coleccion<Tema>();
  readonly comentarios = new Coleccion<Comentario>();
  readonly acciones = new Coleccion<AccionModeracion>();
  private readonly resumen = new BehaviorSubject<ResumenModeracion | null>(null);
  readonly resumen$ = this.resumen.asObservable();

  /** Carga indicadores, temas, comentarios e historial en paralelo. */
  cargar(): Observable<void> {
    return forkJoin({
      resumen: this.http.get<ResumenModeracionDto>(`${this.api}/resumen`),
      temas: this.http.get<ContenidoModeradoDto[]>(`${this.api}/temas`),
      comentarios: this.http.get<ContenidoModeradoDto[]>(`${this.api}/comentarios`),
      historial: this.http.get<AccionModeracionDto[]>(`${this.api}/historial`),
    }).pipe(
      tap((r) => {
        this.resumen.next(aResumen(r.resumen));
        this.temas.reemplazar(r.temas.map(aTemaModerado));
        this.comentarios.reemplazar(r.comentarios.map(aComentarioModerado));
        this.acciones.reemplazar(r.historial.map(aAccion));
      }),
      map(() => undefined),
    );
  }

  /** PUT /api/moderacion/{temas|comentarios}/{id}/{banear|desbanear} y luego refresca el panel. */
  moderar(tipo: TipoContenido, id: number, accion: TipoAccion, motivo?: string): Observable<void> {
    const recurso = tipo === 'TEMA' ? 'temas' : 'comentarios';
    const verbo = accion === 'BANEAR' ? 'banear' : 'desbanear';
    const cuerpo = motivo?.trim() ? { motivo: motivo.trim() } : {};
    return this.http.put<ContenidoModeradoDto>(`${this.api}/${recurso}/${id}/${verbo}`, cuerpo).pipe(
      tap((r) => this.foro.marcarEstado(tipo, id, r.estado, r.motivoBaneo ?? undefined)),
      switchMap(() => this.cargar()),
    );
  }

  /** Solo ADMIN. */
  eliminarRegistro(id: number): Observable<void> {
    return this.http.delete(`${this.api}/historial/${id}`).pipe(
      tap(() => this.acciones.eliminar(id)),
      map(() => undefined),
    );
  }
}
