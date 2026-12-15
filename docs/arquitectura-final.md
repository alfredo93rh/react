# Arquitectura final — Práctica 4

Este documento resume cómo el uso de **genéricos**, **uniones discriminadas**, el tipo **`never`** y los **tipos de utilidad** reduce los errores en tiempo de ejecución (*runtime*) de la Práctica 4, comparado con hacer el mismo proyecto en JavaScript estándar.

Abarca los dos repositorios:

- [`typescript`](https://github.com/alfredo93rh/typescript): `modulo-1` (lógica pura) y `modulo-2` (modelo de datos y cliente genérico).
- [`react`](https://github.com/alfredo93rh/react): este repositorio (interfaz con `DataTable<T>`).

## Idea central

En JavaScript, un error de tipos solo aparece cuando se **ejecuta** la línea que falla, y a veces ni eso: se propaga en silencio como `undefined` o `NaN`. TypeScript traslada esos errores a la **compilación**. Si `npx tsc --noEmit` da 0 errores, hay categorías enteras de fallos que ya no pueden ocurrir.

Además, en todo el código de la práctica no se usa **ninguna aserción `as`, ninguna aserción no nula `!` y ningún `any`**. Todas las garantías vienen del compilador o de comprobaciones reales en tiempo de ejecución (guardas de tipo), nunca de "confía en mí".

---

## 1. Genéricos

### `DataTable<T>` (react)

```ts
export function DataTable<T extends ConId>({ datos, columnas, onGuardar }: DataTableProps<T>)
```

- **Un componente, cualquier entidad.** Se usa con `Estudiante` y con `Asignatura` sin cambiar el componente.
- **Restricción genérica `T extends ConId`.** Toda fila debe tener `id`, que se usa como `key` de React y para identificar la fila editada. Pasar datos sin `id` no compila.
- **Columnas ligadas a las claves reales de `T`.** `Columna<T>` es un tipo mapeado:

  ```ts
  type Columna<T> = { [K in keyof T]-?: ColumnaDe<T, K> }[keyof T];
  ```

  Genera una unión con una variante por cada propiedad de `T`, de modo que en `{ clave: "creditos", renderizar: (v) => ... }` TypeScript sabe que `v` es `number`, y en `"fechaAlta"` que es `Date`.

### `obtenerRecurso<T>` (typescript/modulo-2)

```ts
async obtenerRecurso<T>(endpoint: string, esValido: GuardaTipo<T>): Promise<RespuestaAPI<T>>
```

La lógica de red (validar el endpoint, esperar, buscar, validar, envolver la respuesta) se escribe una sola vez. El tipo `T` se infiere de la guarda que se pasa, y la respuesta `RespuestaAPI<T>` queda tipada en cada llamada.

### Otros genéricos

- `aplicarCambios<T extends ConId>(lista, id, cambios: Partial<T>): T[]`: actualiza una fila de cualquier entidad sin mutar el array.
- `esArrayDe<T>(guarda)`: construye la guarda de `T[]` a partir de la de `T`.
- `editorLiteralNumerico<V extends number>(valores)`: editor para uniones como `Curso = 1 | 2 | 3 | 4`.

### Qué pasaría en JavaScript

| Error | JavaScript | TypeScript |
|---|---|---|
| Columna con una errata: `{ clave: "emial" }` | La celda sale vacía (`fila["emial"]` es `undefined`) y nadie se entera. | `Type '"emial"' is not assignable to type '"apellidos" \| "dni" \| "email" \| ...'` |
| `renderizar: (f) => f.toUpperCase()` sobre una fecha | `TypeError: f.toUpperCase is not a function` **al pintar la tabla**. | `Property 'toUpperCase' does not exist on type 'Date'` |
| Usar un editor numérico en una columna de texto | El nombre del estudiante pasa a ser un número y falla más adelante. | `Type 'EditorColumna<number>' is not assignable to ...` |
| Usar el resultado de `obtenerRecurso` como si fuera otro recurso | `undefined` en propiedades inexistentes. | Error de compilación al acceder a la propiedad. |

Los tres primeros errores se han provocado a propósito durante el desarrollo para comprobar que el compilador los detecta. Los mensajes de la tabla son los que dio `tsc`.

---

## 2. Uniones discriminadas

### `EstadoMatricula` (typescript/modulo-2)

```ts
type EstadoMatricula = MatriculaActiva | MatriculaSuspendida | MatriculaFinalizada;
//                     { tipo: "ACTIVA"; asignaturas }  { tipo: "SUSPENDIDA"; motivo }  { tipo: "FINALIZADA"; notaMedia }
```

En JavaScript lo habitual sería un objeto con campos opcionales (`{ tipo, asignaturas?, motivo?, notaMedia? }`), que permite **estados imposibles**: una matrícula "FINALIZADA" sin nota, o "ACTIVA" con motivo de suspensión. El error salta cuando alguien hace `estado.notaMedia.toFixed(2)` y `notaMedia` no existe: `TypeError: Cannot read properties of undefined`.

Con la unión discriminada:

- Un estado inválido **no se puede construir**: no compila.
- Dentro de cada `case` del `switch`, TypeScript estrecha el tipo (*narrowing*). Solo deja acceder a `notaMedia` en `case "FINALIZADA"`.

### `Resultado` (react, `DiferenciaFechas.tsx`)

```ts
type Resultado =
  | { estado: "INCOMPLETO" }
  | { estado: "OK"; dias: number }
  | { estado: "ERROR"; mensaje: string };
```

Es el mismo patrón aplicado a la UI: el número de días solo existe cuando el cálculo ha ido bien, y el mensaje solo cuando ha fallado. No hay combinaciones como "error con días calculados".

---

## 3. Análisis exhaustivo con `never`

`generarReporte` (typescript/modulo-2) y `describir` (react) terminan su `switch` así:

```ts
default: {
  const comprobacionExhaustiva: never = estado;
  throw new Error(`Estado de matrícula no manejado: ${JSON.stringify(comprobacionExhaustiva)}`);
}
```

**Prueba realizada:** se añadió un cuarto estado `MatriculaAnulada` a la unión sin tocar `generarReporte`, y la compilación falló al momento:

```
src/domain/reportes.ts(41,13): error TS2322: Type 'MatriculaAnulada' is not assignable to type 'never'.
```

**En JavaScript**, el nuevo estado caería en el `default` (o en ningún `case`) y la función devolvería `undefined` o un texto incorrecto **en producción**, cuando un usuario llegara a ese estado. Con `never`, el compilador obliga a revisar **todas** las funciones que evalúan la unión cada vez que esta crece.

Los diccionarios `Record<Periodo, string>` y `Record<TipoAsignatura, string>` de `App.tsx` dan una garantía equivalente: si se añade un nuevo `Periodo` y falta su etiqueta, no compila.

---

## 4. Tipos de utilidad

| Tipo | Dónde | Error que evita |
|---|---|---|
| `Partial<T>` | `EstadoEdicion<T>.borrador`, `onGuardar(id, cambios: Partial<T>)`, `aplicarCambios` | Mientras se edita una fila, el borrador solo contiene los campos cambiados. El tipo refleja que pueden faltar campos, así que no se puede tratar el borrador como una entidad completa por error. Al guardar, `{ ...fila, ...cambios }` vuelve a dar un `T` completo. |
| `Record<K, V>` | `textos` y `errores` de `EstadoEdicion<T>` (`Partial<Record<keyof T, string>>`), etiquetas de `Periodo` y `TipoAsignatura` | Los diccionarios solo admiten claves válidas, y los `Record` completos obligan a cubrir todas las claves. |
| Tipos mapeados | `Columna<T>` | Cada columna se relaciona con el tipo exacto de su propiedad. |
| `readonly` / `readonly T[]` | IDs de las entidades, props `datos` y `columnas`, parámetros de `math-utils.ts` | Impiden reasignar un `id` o mutar los arrays recibidos, una fuente clásica de errores en el estado de React. |

### `Partial<T>` y la validación de la edición

El estado de edición separa:

- `textos`: lo que el usuario está tecleando (siempre texto).
- `borrador: Partial<T>`: solo los valores que **ya han pasado la validación** y tienen el tipo correcto (`number` para créditos, `Date` para fechas...).
- `errores`: los campos con texto no válido. Mientras haya alguno, el botón Guardar está deshabilitado.

En JavaScript sería fácil acabar guardando `"50"` (string) en lugar de `50` (number), o un `NaN` en los créditos. Aquí, cada `EditorColumna<V>` convierte el texto a `V` o devuelve `null`, y el compilador comprueba que el editor de cada columna produce el tipo de esa propiedad.

---

## 5. Librerías externas y archivos `.d.ts`

Luxon está escrita en JavaScript y no incluye tipos. Se instala `@types/luxon`, que aporta archivos `.d.ts` con las firmas de `DateTime`, `diff`, `isValid`, etc., sin código ejecutable.

```ts
export function diferenciaEnDias(inicio: Date, fin: Date): number
```

- La entrada (`Date`) y la salida (`number`) son estrictas.
- Una fecha inválida (`new Date("texto")`) se detecta con `isValid` y lanza un `RangeError` claro, en lugar de devolver `NaN`.
- Se compara el inicio de cada día y se redondea, así que los cambios de horario de verano (días de 23 o 25 horas) no producen decimales.

Sin `@types/luxon`, TypeScript trataría el módulo como implícitamente `any` (error en modo estricto) y no detectaría, por ejemplo, un `dt.diff(otra, "dias")` con la unidad mal escrita.

---

## 6. Configuración estricta y verificación

- `"strict": true` en todos los proyectos, más `"noUncheckedIndexedAccess": true` (`array[i]` es `T | undefined`) y `"forceConsistentCasingInFileNames": true`.
- **`npx tsc --noEmit` da 0 errores** en `modulo-1`, `modulo-2` y `react`.
- En `react`, la plantilla de Vite deja el `tsconfig.json` raíz sin archivos (`"files": []`), así que `npx tsc --noEmit` no comprobaba nada. Se ha cambiado para que herede `tsconfig.app.json` e incluya `src/`, de modo que el comando revise de verdad todo el código. `npm run typecheck` comprueba también `vite.config.ts`.

## Conclusión

| Técnica | Tipo de error que elimina |
|---|---|
| Genéricos con restricciones | Mezclar entidades, columnas que no existen, filas sin `id`, código duplicado por entidad. |
| Uniones discriminadas | Estados imposibles y acceso a propiedades que no existen en ese estado. |
| `never` | Casos olvidados al ampliar una unión: el error pasa de producción a compilación. |
| `Partial`, `Record`, tipos mapeados, `readonly` | Datos a medio rellenar tratados como completos, diccionarios incompletos, mutaciones accidentales. |
| Guardas de tipo en lugar de `as` | Datos externos con forma incorrecta que entran en la aplicación sin control. |

En JavaScript, cada error de estas tablas solo se descubre ejecutando el camino exacto que falla, normalmente en las pruebas manuales o en producción. Con TypeScript estricto se descubren al compilar, antes de que el código llegue a ejecutarse.
