import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Colección observable genérica (patrón Observer con RxJS).
 *
 * Guarda en un arreglo de Angular los datos que llegan desde los microservicios. Cada vez que el
 * arreglo cambia (carga, creación, edición o eliminación confirmada por la API) todos los componentes
 * suscritos se actualizan solos, sin volver a pedir todo al servidor.
 */
export class Coleccion<T extends { id: number }> {
  private readonly sujeto: BehaviorSubject<T[]>;
  readonly cambios$: Observable<T[]>;

  constructor(iniciales: T[] = []) {
    this.sujeto = new BehaviorSubject<T[]>([...iniciales]);
    this.cambios$ = this.sujeto.asObservable();
  }

  /** Copia actual del arreglo. */
  get valor(): T[] {
    return this.sujeto.value;
  }

  buscar(id: number): T | undefined {
    return this.valor.find((item) => item.id === id);
  }

  /** Reemplaza todo el contenido (por ejemplo, después de un GET de la lista). */
  reemplazar(lista: T[]): void {
    this.sujeto.next([...lista]);
  }

  /** Agrega el elemento o lo reemplaza si ya existe un elemento con el mismo id. */
  guardar(item: T): T {
    const existe = this.valor.some((actual) => actual.id === item.id);
    this.sujeto.next(existe ? this.valor.map((actual) => (actual.id === item.id ? item : actual)) : [...this.valor, item]);
    return item;
  }

  actualizar(id: number, cambios: Partial<T>): T | undefined {
    let actualizado: T | undefined;
    this.sujeto.next(
      this.valor.map((item) => {
        if (item.id !== id) return item;
        actualizado = { ...item, ...cambios };
        return actualizado;
      }),
    );
    return actualizado;
  }

  eliminar(id: number): void {
    this.sujeto.next(this.valor.filter((item) => item.id !== id));
  }

  eliminarDonde(condicion: (item: T) => boolean): void {
    this.sujeto.next(this.valor.filter((item) => !condicion(item)));
  }

  /** Quita los elementos que cumplen la condición y agrega los nuevos (recarga parcial). */
  reemplazarDonde(condicion: (item: T) => boolean, nuevos: T[]): void {
    this.sujeto.next([...this.valor.filter((item) => !condicion(item)), ...nuevos]);
  }

  vaciar(): void {
    this.sujeto.next([]);
  }
}
