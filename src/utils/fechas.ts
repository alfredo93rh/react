import { DateTime } from "luxon";

/*
 * Utilidades de fechas sobre la librería externa Luxon.
 *
 * Luxon está escrita en JavaScript; sus tipos vienen del paquete
 * @types/luxon (archivos .d.ts que solo contienen declaraciones).
 * Gracias a ellos, `DateTime.fromJSDate(...)`, `.diff(...)` o `.isValid`
 * están tipados y el compilador detecta usos incorrectos.
 */

/** Convierte un Date de JavaScript en un DateTime de Luxon válido o lanza un error. */
function aDateTime(fecha: Date, nombre: string): DateTime {
  const dt = DateTime.fromJSDate(fecha);
  if (!dt.isValid) {
    throw new RangeError(`La fecha "${nombre}" no es válida`);
  }
  return dt;
}

/**
 * Diferencia en días naturales entre dos fechas (`fin - inicio`).
 *
 * - Ignora la hora: compara el inicio del día de cada fecha.
 * - El resultado es positivo si `fin` es posterior a `inicio` y negativo si es anterior.
 * - Redondea para que los cambios de horario de verano (días de 23 o 25 h)
 *   no produzcan decimales.
 *
 * @throws {RangeError} Si alguna de las fechas no es válida (p. ej. `new Date("texto")`).
 */
export function diferenciaEnDias(inicio: Date, fin: Date): number {
  const desde = aDateTime(inicio, "inicio").startOf("day");
  const hasta = aDateTime(fin, "fin").startOf("day");
  return Math.round(hasta.diff(desde, "days").days);
}

/** Formatea una fecha como dd/MM/yyyy. */
export function formatearFecha(fecha: Date): string {
  const dt = DateTime.fromJSDate(fecha);
  return dt.isValid ? dt.toFormat("dd/MM/yyyy") : "Fecha no válida";
}

/** Convierte un Date al formato yyyy-MM-dd que usan los <input type="date">. */
export function aTextoISO(fecha: Date): string {
  return DateTime.fromJSDate(fecha).toISODate() ?? "";
}

/** Interpreta un texto yyyy-MM-dd como fecha local. Devuelve `null` si no es válido. */
export function desdeTextoISO(texto: string): Date | null {
  const dt = DateTime.fromISO(texto);
  return dt.isValid ? dt.toJSDate() : null;
}
