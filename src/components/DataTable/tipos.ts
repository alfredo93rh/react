import type { ReactNode } from "react";

/** Restricción genérica: toda fila debe tener un identificador único. */
export interface ConId {
  readonly id: string | number;
}

/**
 * Cómo se edita el valor de una columna.
 * `V` es el tipo exacto de la propiedad (string, number, Date, Curso...).
 */
export interface EditorColumna<V> {
  /** Tipo de <input> que se muestra al editar. */
  tipoInput: "text" | "number" | "email" | "date";
  /** Convierte el valor actual en el texto que muestra el input. */
  aTexto: (valor: V) => string;
  /**
   * Convierte lo que escribe el usuario en un valor del tipo correcto.
   * Devuelve `null` si el texto no es válido.
   */
  desdeTexto: (texto: string) => V | null;
}

/**
 * Definición de una columna concreta para la clave `K` de `T`.
 * Gracias a `K`, `renderizar` y `editor` reciben exactamente el tipo `T[K]`
 * de esa propiedad, no un tipo genérico.
 */
export interface ColumnaDe<T, K extends keyof T> {
  clave: K;
  titulo: string;
  renderizar?: (valor: T[K], fila: T) => ReactNode;
  /** Si se omite, la columna es de solo lectura. */
  editor?: EditorColumna<T[K]>;
}

/**
 * Columna de `T`: unión de una `ColumnaDe<T, K>` por cada clave `K` de `T`.
 *
 * Ejemplo con T = { nombre: string; creditos: number }:
 *   Columna<T> = ColumnaDe<T, "nombre"> | ColumnaDe<T, "creditos">
 *
 * Así, en la columna { clave: "creditos", renderizar: (v) => ... },
 * TypeScript sabe que `v` es `number`.
 */
export type Columna<T> = {
  [K in keyof T]-?: ColumnaDe<T, K>;
}[keyof T];

/**
 * Estado temporal mientras se edita una fila.
 * `borrador` es `Partial<T>`: el usuario puede haber cambiado solo algunos
 * campos, así que ninguno es obligatorio todavía.
 */
export interface EstadoEdicion<T extends ConId> {
  idFila: T["id"];
  /** Cambios válidos pendientes de guardar. */
  borrador: Partial<T>;
  /** Texto que el usuario está escribiendo en cada input. */
  textos: Partial<Record<keyof T, string>>;
  /** Mensajes de error de los campos con texto no válido. */
  errores: Partial<Record<keyof T, string>>;
}

export interface DataTableProps<T extends ConId> {
  datos: readonly T[];
  columnas: readonly Columna<T>[];
  titulo?: string;
  /** Se llama al guardar una fila editada, solo con los campos modificados. */
  onGuardar?: (id: T["id"], cambios: Partial<T>) => void;
  mensajeVacio?: string;
}
