import type { ConId } from "../components/DataTable/tipos";

/**
 * Aplica unos cambios parciales a la fila con el `id` indicado.
 * Devuelve un array nuevo (no muta el original), como exige el estado de React.
 */
export function aplicarCambios<T extends ConId>(
  lista: readonly T[],
  id: T["id"],
  cambios: Partial<T>,
): T[] {
  return lista.map((fila) => (fila.id === id ? { ...fila, ...cambios } : fila));
}
