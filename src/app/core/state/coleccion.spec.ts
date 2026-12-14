import { Coleccion } from './coleccion';

interface Item {
  id: number;
  nombre: string;
}

describe('Coleccion (patrón Observer)', () => {
  let coleccion: Coleccion<Item>;
  let emitido: Item[];

  beforeEach(() => {
    coleccion = new Coleccion<Item>([{ id: 1, nombre: 'a' }, { id: 2, nombre: 'b' }]);
    coleccion.cambios$.subscribe((lista) => (emitido = lista));
  });

  it('emite el valor inicial y permite buscar', () => {
    expect(emitido.length).toBe(2);
    expect(coleccion.buscar(2)?.nombre).toBe('b');
    expect(coleccion.buscar(9)).toBeUndefined();
    expect(new Coleccion<Item>().valor).toEqual([]);
  });

  it('reemplazar cambia todo el arreglo', () => {
    coleccion.reemplazar([{ id: 5, nombre: 'z' }]);
    expect(emitido).toEqual([{ id: 5, nombre: 'z' }]);
  });

  it('guardar agrega o reemplaza por id', () => {
    coleccion.guardar({ id: 3, nombre: 'c' });
    expect(emitido.length).toBe(3);
    coleccion.guardar({ id: 1, nombre: 'A' });
    expect(coleccion.buscar(1)?.nombre).toBe('A');
    expect(emitido.length).toBe(3);
  });

  it('actualizar modifica solo el elemento indicado', () => {
    expect(coleccion.actualizar(2, { nombre: 'B' })).toEqual({ id: 2, nombre: 'B' });
    expect(coleccion.buscar(1)?.nombre).toBe('a');
    expect(coleccion.actualizar(99, { nombre: 'x' })).toBeUndefined();
  });

  it('eliminar, eliminarDonde, reemplazarDonde y vaciar', () => {
    coleccion.eliminar(1);
    expect(emitido.map((i) => i.id)).toEqual([2]);
    coleccion.reemplazarDonde((i) => i.id === 2, [{ id: 7, nombre: 'g' }, { id: 8, nombre: 'h' }]);
    expect(emitido.map((i) => i.id)).toEqual([7, 8]);
    coleccion.eliminarDonde((i) => i.id > 7);
    expect(emitido.map((i) => i.id)).toEqual([7]);
    coleccion.vaciar();
    expect(emitido).toEqual([]);
  });
});
