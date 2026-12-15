import { useState } from "react";
import type { ReactNode } from "react";
import { formatearFecha } from "../../utils/fechas";
import type { ColumnaDe, ConId, DataTableProps, EstadoEdicion } from "./tipos";
import "./DataTable.css";

/** Devuelve una copia de `obj` con `clave` = `valor`, sin mutar el original. */
function conValor<O, K extends keyof O>(obj: O, clave: K, valor: O[K]): O {
  const copia = { ...obj };
  copia[clave] = valor;
  return copia;
}

/** Devuelve una copia de un Partial<O> sin la propiedad `clave`. */
function sinClave<O, K extends keyof O>(obj: Partial<O>, clave: K): Partial<O> {
  const copia: Partial<O> = { ...obj };
  delete copia[clave];
  return copia;
}

/** Representación por defecto de un valor cuando la columna no define `renderizar`. */
function textoPorDefecto(valor: unknown): ReactNode {
  if (valor === undefined || valor === null || valor === "") return "—";
  if (valor instanceof Date) return formatearFecha(valor);
  if (typeof valor === "string" || typeof valor === "number" || typeof valor === "boolean") {
    return String(valor);
  }
  return JSON.stringify(valor);
}

function hayErrores(errores: Partial<Record<PropertyKey, string>>): boolean {
  return Object.values(errores).some((mensaje) => mensaje !== undefined);
}

/**
 * Tabla de datos genérica.
 *
 * `T` es el tipo de cada fila y debe cumplir `ConId` (tener un `id`).
 * Las columnas solo pueden referirse a claves que existen en `T`:
 * una columna `{ clave: "nombr" }` con una errata no compila.
 */
export function DataTable<T extends ConId>({
  datos,
  columnas,
  titulo,
  onGuardar,
  mensajeVacio = "No hay datos para mostrar.",
}: DataTableProps<T>) {
  // Estado de edición: null si no se está editando ninguna fila.
  // Su `borrador` es Partial<T> porque el usuario puede no haber rellenado todos los campos.
  const [edicion, setEdicion] = useState<EstadoEdicion<T> | null>(null);

  const permiteEditar = onGuardar !== undefined && columnas.some((c) => c.editor !== undefined);

  function iniciarEdicion(fila: T): void {
    setEdicion({ idFila: fila.id, borrador: {}, textos: {}, errores: {} });
  }

  function cancelarEdicion(): void {
    setEdicion(null);
  }

  function guardarEdicion(): void {
    if (edicion === null || onGuardar === undefined || hayErrores(edicion.errores)) return;
    onGuardar(edicion.idFila, edicion.borrador);
    setEdicion(null);
  }

  /** Procesa lo que escribe el usuario en un input de la columna `columna`. */
  function cambiarCampo<K extends keyof T>(columna: ColumnaDe<T, K>, texto: string): void {
    const editor = columna.editor;
    if (editor === undefined) return;

    const valor = editor.desdeTexto(texto);
    const clave = columna.clave;

    setEdicion((previo) => {
      if (previo === null) return previo;
      const textos = conValor(previo.textos, clave, texto);

      if (valor === null) {
        // Texto no válido: se guarda el mensaje y se descarta el valor del borrador.
        return {
          ...previo,
          textos,
          borrador: sinClave(previo.borrador, clave),
          errores: conValor(previo.errores, clave, `Valor no válido para "${columna.titulo}"`),
        };
      }

      return {
        ...previo,
        textos,
        borrador: conValor(previo.borrador, clave, valor),
        errores: sinClave(previo.errores, clave),
      };
    });
  }

  function renderizarCelda<K extends keyof T>(columna: ColumnaDe<T, K>, fila: T): ReactNode {
    const valor = fila[columna.clave];
    const editando = edicion !== null && edicion.idFila === fila.id;

    if (editando && columna.editor !== undefined) {
      const editor = columna.editor;
      const texto = edicion.textos[columna.clave] ?? editor.aTexto(valor);
      const error = edicion.errores[columna.clave];
      return (
        <div className="dt-campo">
          <input
            type={editor.tipoInput}
            value={texto}
            aria-label={columna.titulo}
            aria-invalid={error !== undefined}
            onChange={(evento) => cambiarCampo(columna, evento.target.value)}
          />
          {error !== undefined && <span className="dt-error">{error}</span>}
        </div>
      );
    }

    return columna.renderizar ? columna.renderizar(valor, fila) : textoPorDefecto(valor);
  }

  return (
    <section className="dt">
      {titulo !== undefined && <h2 className="dt-titulo">{titulo}</h2>}
      <div className="dt-scroll">
        <table>
          <thead>
            <tr>
              {permiteEditar && <th scope="col">Acciones</th>}
              {columnas.map((columna) => (
                <th key={String(columna.clave)} scope="col">
                  {columna.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datos.length === 0 ? (
              <tr>
                <td className="dt-vacio" colSpan={columnas.length + (permiteEditar ? 1 : 0)}>
                  {mensajeVacio}
                </td>
              </tr>
            ) : (
              datos.map((fila) => {
                const editandoEsta = edicion !== null && edicion.idFila === fila.id;
                return (
                  <tr key={fila.id} className={editandoEsta ? "dt-editando" : undefined}>
                    {permiteEditar && (
                      <td className="dt-acciones">
                        {editandoEsta ? (
                          <>
                            <button
                              type="button"
                              onClick={guardarEdicion}
                              disabled={hayErrores(edicion.errores)}
                            >
                              Guardar
                            </button>
                            <button type="button" className="dt-secundario" onClick={cancelarEdicion}>
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => iniciarEdicion(fila)}
                            disabled={edicion !== null}
                          >
                            Editar
                          </button>
                        )}
                      </td>
                    )}
                    {columnas.map((columna) => (
                      <td key={String(columna.clave)}>{renderizarCelda(columna, fila)}</td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
