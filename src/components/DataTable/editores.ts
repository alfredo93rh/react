import { aTextoISO, desdeTextoISO } from "../../utils/fechas";
import type { EditorColumna } from "./tipos";

/*
 * Editores reutilizables para las columnas del DataTable.
 * Cada uno está tipado con el tipo exacto del valor que edita, así que
 * el compilador impide, por ejemplo, usar `editorNumero` en una columna de texto
 * o `editorTexto` en una propiedad opcional (string | undefined).
 */

/** Texto obligatorio (no vacío). */
export const editorTexto: EditorColumna<string> = {
  tipoInput: "text",
  aTexto: (valor) => valor,
  desdeTexto: (texto) => (texto.trim() === "" ? null : texto.trim()),
};

/** Texto opcional: un campo vacío se guarda como `undefined`. */
export const editorTextoOpcional: EditorColumna<string | undefined> = {
  tipoInput: "text",
  aTexto: (valor) => valor ?? "",
  desdeTexto: (texto) => (texto.trim() === "" ? undefined : texto.trim()),
};

/** Email con una validación de formato básica. */
export const editorEmail: EditorColumna<string> = {
  tipoInput: "email",
  aTexto: (valor) => valor,
  desdeTexto: (texto) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto.trim()) ? texto.trim() : null),
};

/** Fecha editada con <input type="date">. */
export const editorFecha: EditorColumna<Date> = {
  tipoInput: "date",
  aTexto: aTextoISO,
  desdeTexto: desdeTextoISO,
};

/** Número entero dentro de un rango. */
export function editorEntero(minimo: number, maximo: number): EditorColumna<number> {
  return {
    tipoInput: "number",
    aTexto: (valor) => String(valor),
    desdeTexto: (texto) => {
      const numero = Number(texto);
      return texto.trim() !== "" && Number.isInteger(numero) && numero >= minimo && numero <= maximo
        ? numero
        : null;
    },
  };
}

/**
 * Editor para una unión de literales numéricos (p. ej. Curso = 1 | 2 | 3 | 4).
 * `valores` es la lista de valores permitidos; la guarda `incluye` estrecha
 * el número leído al tipo literal sin usar `as`.
 */
export function editorLiteralNumerico<V extends number>(valores: readonly V[]): EditorColumna<V> {
  const incluye = (n: number): n is V => valores.some((v) => v === n);
  return {
    tipoInput: "number",
    aTexto: (valor) => String(valor),
    desdeTexto: (texto) => {
      const numero = Number(texto);
      return texto.trim() !== "" && incluye(numero) ? numero : null;
    },
  };
}
