import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Colección observable genérica (patrón Observer con RxJS).
 *
 * Los datos viven en un arreglo dentro de un BehaviorSubject: cada vez que el arreglo
 * cambia, todos los componentes suscritos se actualizan solos. Además se guarda una
 * copia en localStorage para que la demo no se pierda al recargar la página.
 */
export class Coleccion<T extends { id: number }> {
  private readonly sujeto: BehaviorSubject<T[]>;
  readonly cambios$: Observable<T[]>;

  constructor(private readonly clave: string, private readonly iniciales: T[]) {
    this.sujeto = new BehaviorSubject<T[]>(this.leer() ?? structuredClone(iniciales));
    this.cambios$ = this.sujeto.asObservable();
  }

  /** Copia actual del arreglo. */
  get valor(): T[] {
    return this.sujeto.value;
  }

  buscar(id: number): T | undefined {
    return this.valor.find((item) => item.id === id);
  }

  siguienteId(): number {
    return this.valor.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  agregar(item: T): T {
    this.emitir([...this.valor, item]);
    return item;
  }

  actualizar(id: number, cambios: Partial<T>): T | undefined {
    let actualizado: T | undefined;
    this.emitir(
      this.valor.map((item) => {
        if (item.id !== id) return item;
        actualizado = { ...item, ...cambios };
        return actualizado;
      }),
    );
    return actualizado;
  }

  eliminar(id: number): void {
    this.emitir(this.valor.filter((item) => item.id !== id));
  }

  eliminarDonde(condicion: (item: T) => boolean): void {
    this.emitir(this.valor.filter((item) => !condicion(item)));
  }

  restablecer(): void {
    this.emitir(structuredClone(this.iniciales));
  }

  private emitir(lista: T[]): void {
    this.sujeto.next(lista);
    try {
      localStorage.setItem(this.clave, JSON.stringify(lista));
    } catch {
      /* Modo privado o almacenamiento lleno: la app sigue funcionando en memoria. */
    }
  }

  private leer(): T[] | null {
    try {
      const guardado = localStorage.getItem(this.clave);
      return guardado ? (JSON.parse(guardado) as T[]) : null;
    } catch {
      return null;
    }
  }
}
