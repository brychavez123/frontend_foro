import { Pipe, PipeTransform } from '@angular/core';

/** "hace 5 minutos", "hace 2 días"… */
@Pipe({ name: 'tiempoRelativo' })
export class TiempoRelativoPipe implements PipeTransform {
  transform(fechaIso: string | undefined): string {
    if (!fechaIso) return '';
    const segundos = Math.max(0, Math.floor((Date.now() - new Date(fechaIso).getTime()) / 1000));
    const unidades: [number, string, string][] = [
      [31536000, 'año', 'años'],
      [2592000, 'mes', 'meses'],
      [604800, 'semana', 'semanas'],
      [86400, 'día', 'días'],
      [3600, 'hora', 'horas'],
      [60, 'minuto', 'minutos'],
    ];
    for (const [s, singular, plural] of unidades) {
      const n = Math.floor(segundos / s);
      if (n >= 1) return `hace ${n} ${n === 1 ? singular : plural}`;
    }
    return 'recién';
  }
}
