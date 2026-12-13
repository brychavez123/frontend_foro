import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { mensajeError } from '../../core/http/errores';
import { EstadoPublicacion, ResumenModeracion, TipoContenido } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { ForoFacade } from '../../core/services/foro.facade';
import { NotificacionService } from '../../core/services/notificacion.service';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { EstadoVacioComponent } from '../../shared/components/estado-vacio/estado-vacio.component';
import { ModalConfirmarComponent } from '../../shared/components/modal-confirmar/modal-confirmar.component';
import { ModalMotivoComponent } from '../../shared/components/modal-motivo/modal-motivo.component';
import { TiempoRelativoPipe } from '../../shared/pipes/tiempo-relativo.pipe';

type Pestana = 'temas' | 'comentarios' | 'historial';

/** Panel de moderación (equivale a ms-moderacion): banear, desbanear e historial. */
@Component({
  selector: 'app-moderacion',
  imports: [DatePipe, FormsModule, RouterLink, AvatarComponent, EstadoVacioComponent, ModalConfirmarComponent, ModalMotivoComponent, TiempoRelativoPipe],
  templateUrl: './moderacion.component.html',
  styleUrl: './moderacion.component.css',
})
export class ModeracionComponent implements OnInit {
  private readonly facade = inject(ForoFacade);
  private readonly notificaciones = inject(NotificacionService);
  readonly auth = inject(AuthService);

  pestana = signal<Pestana>('temas');
  filtroEstado = signal<EstadoPublicacion | 'TODOS'>('TODOS');
  filtroTexto = signal('');
  filtroTipo = signal<TipoContenido | 'TODOS'>('TODOS');

  private temas = toSignal(this.facade.temasModeracion$, { initialValue: [] });
  private comentarios = toSignal(this.facade.comentariosModeracion$, { initialValue: [] });
  private historial = toSignal(this.facade.historial$, { initialValue: [] });
  private resumenServidor = toSignal(this.facade.resumenModeracion$, { initialValue: null });

  aBanear = signal<{ tipo: TipoContenido; id: number; texto: string } | null>(null);
  aEliminarRegistro = signal<number | null>(null);

  /** Indicadores calculados por ms-moderacion (GET /api/moderacion/resumen). */
  resumen = computed<ResumenModeracion>(
    () =>
      this.resumenServidor() ?? {
        temasActivos: 0, temasBaneados: 0, comentariosActivos: 0, comentariosBaneados: 0,
        totalBaneos: 0, totalDesbaneos: 0, acciones7dias: 0,
      },
  );

  temasFiltrados = computed(() =>
    this.temas().filter((t) => this.pasaFiltro(t.estado, `${t.titulo} ${t.contenido} ${t.autor.nombre ?? ''}`)),
  );

  comentariosFiltrados = computed(() =>
    this.comentarios().filter((c) => this.pasaFiltro(c.estado, `${c.contenido} ${c.autor.nombre ?? ''} ${c.tema?.titulo ?? ''}`)),
  );

  historialFiltrado = computed(() => {
    const q = this.filtroTexto().toLowerCase().trim();
    return this.historial().filter(
      (a) =>
        (this.filtroTipo() === 'TODOS' || a.tipoContenido === this.filtroTipo()) &&
        (!q || `${a.descripcionContenido} ${a.motivo ?? ''} ${a.moderador?.nombre ?? ''}`.toLowerCase().includes(q)),
    );
  });

  ngOnInit(): void {
    this.facade.cargarModeracion();
  }

  cambiarPestana(p: Pestana): void {
    this.pestana.set(p);
    this.filtroTexto.set('');
  }

  banear(motivo: string): void {
    const objetivo = this.aBanear();
    if (!objetivo) return;
    this.aBanear.set(null);
    this.facade.moderar(objetivo.tipo, objetivo.id, 'BANEAR', motivo).subscribe({
      next: () => this.notificaciones.aviso(`${objetivo.tipo === 'TEMA' ? 'Tema' : 'Comentario'} #${objetivo.id} baneado.`, 'Acción registrada'),
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  desbanear(tipo: TipoContenido, id: number): void {
    this.facade.moderar(tipo, id, 'DESBANEAR').subscribe({
      next: () => this.notificaciones.exito(`${tipo === 'TEMA' ? 'Tema' : 'Comentario'} #${id} restaurado.`, 'Acción registrada'),
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  eliminarRegistro(): void {
    const id = this.aEliminarRegistro()!;
    this.aEliminarRegistro.set(null);
    this.facade.eliminarRegistroModeracion(id).subscribe({
      next: () => this.notificaciones.exito('El registro se eliminó del historial.'),
      error: (e) => this.notificaciones.error(mensajeError(e)),
    });
  }

  private pasaFiltro(estado: EstadoPublicacion, texto: string): boolean {
    const q = this.filtroTexto().toLowerCase().trim();
    return (this.filtroEstado() === 'TODOS' || estado === this.filtroEstado()) && (!q || texto.toLowerCase().includes(q));
  }
}
