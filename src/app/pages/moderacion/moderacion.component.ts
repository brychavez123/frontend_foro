import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { EstadoPublicacion, TipoContenido } from '../../core/models/models';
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
export class ModeracionComponent {
  private readonly facade = inject(ForoFacade);
  private readonly notificaciones = inject(NotificacionService);
  readonly auth = inject(AuthService);

  pestana = signal<Pestana>('temas');
  filtroEstado = signal<EstadoPublicacion | 'TODOS'>('TODOS');
  filtroTexto = signal('');
  filtroTipo = signal<TipoContenido | 'TODOS'>('TODOS');

  private temas = toSignal(this.facade.temas$, { initialValue: [] });
  private comentarios = toSignal(this.facade.comentarios$, { initialValue: [] });
  private historial = toSignal(this.facade.historial$, { initialValue: [] });

  aBanear = signal<{ tipo: TipoContenido; id: number; texto: string } | null>(null);
  aEliminarRegistro = signal<number | null>(null);

  resumen = computed(() => {
    const semana = Date.now() - 7 * 86400000;
    return {
      temasActivos: this.temas().filter((t) => t.estado === 'ACTIVO').length,
      temasBaneados: this.temas().filter((t) => t.estado === 'BANEADO').length,
      comentariosActivos: this.comentarios().filter((c) => c.estado === 'ACTIVO').length,
      comentariosBaneados: this.comentarios().filter((c) => c.estado === 'BANEADO').length,
      acciones7dias: this.historial().filter((a) => new Date(a.fecha).getTime() >= semana).length,
    };
  });

  temasFiltrados = computed(() =>
    this.temas().filter((t) => this.pasaFiltro(t.estado, `${t.titulo} ${t.contenido} ${t.autor?.nombre ?? ''}`)),
  );

  comentariosFiltrados = computed(() =>
    this.comentarios().filter((c) => this.pasaFiltro(c.estado, `${c.contenido} ${c.autor?.nombre ?? ''} ${c.tema?.titulo ?? ''}`)),
  );

  historialFiltrado = computed(() => {
    const q = this.filtroTexto().toLowerCase().trim();
    return this.historial().filter(
      (a) =>
        (this.filtroTipo() === 'TODOS' || a.tipoContenido === this.filtroTipo()) &&
        (!q || `${a.descripcionContenido} ${a.motivo ?? ''} ${a.moderador?.nombre ?? ''}`.toLowerCase().includes(q)),
    );
  });

  cambiarPestana(p: Pestana): void {
    this.pestana.set(p);
    this.filtroTexto.set('');
  }

  banear(motivo: string): void {
    const objetivo = this.aBanear();
    if (!objetivo) return;
    const error = this.facade.moderar(objetivo.tipo, objetivo.id, 'BANEAR', motivo);
    if (error) this.notificaciones.error(error);
    else this.notificaciones.aviso(`${objetivo.tipo === 'TEMA' ? 'Tema' : 'Comentario'} #${objetivo.id} baneado.`, 'Acción registrada');
    this.aBanear.set(null);
  }

  desbanear(tipo: TipoContenido, id: number): void {
    const error = this.facade.moderar(tipo, id, 'DESBANEAR');
    if (error) this.notificaciones.error(error);
    else this.notificaciones.exito(`${tipo === 'TEMA' ? 'Tema' : 'Comentario'} #${id} restaurado.`, 'Acción registrada');
  }

  eliminarRegistro(): void {
    this.facade.eliminarRegistroModeracion(this.aEliminarRegistro()!);
    this.notificaciones.exito('El registro se eliminó del historial.');
    this.aEliminarRegistro.set(null);
  }

  private pasaFiltro(estado: EstadoPublicacion, texto: string): boolean {
    const q = this.filtroTexto().toLowerCase().trim();
    return (this.filtroEstado() === 'TODOS' || estado === this.filtroEstado()) && (!q || texto.toLowerCase().includes(q));
  }
}
