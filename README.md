# React + TypeScript — Práctica 4 (Laboratorio 3)

Interfaz de gestión universitaria hecha con React, TypeScript en modo estricto y Vite. El componente central es una **tabla de datos genérica `DataTable<T>`** con edición de filas.

**Autor:** Alfredo Ramírez Herrero — CFGS ASIR

Los laboratorios 1 y 2 están en el repositorio independiente [`typescript`](https://github.com/alfredo93rh/typescript).

## Qué incluye

- **`DataTable<T>`**: recibe un array de datos de tipo `T` y un array de columnas en el que cada columna indica una clave de `T`. Se usa con dos entidades distintas (`Estudiante` y `Asignatura`) sin cambiar una sola línea del componente.
- **Edición de filas con `Partial<T>`**: el estado temporal de edición guarda los cambios como `Partial<T>`, porque el usuario puede no haber rellenado todos los campos. Cada campo se valida y, mientras haya un error, no se puede guardar.
- **Tipos de utilidad**: `Partial<T>`, `Record<K, V>` y tipos mapeados.
- **Librería externa con sus tipos**: [Luxon](https://moment.github.io/luxon/) + `@types/luxon`. La función `diferenciaEnDias(inicio, fin)` de `src/utils/fechas.ts` devuelve la diferencia en días, con entrada y salida estrictamente tipadas.
- **Análisis exhaustivo con `never`** en el componente `DiferenciaFechas`.

## Estructura

```
src/
  components/
    DataTable/
      DataTable.tsx     Componente genérico DataTable<T>
      tipos.ts          Columna<T>, EstadoEdicion<T>, DataTableProps<T>...
      editores.ts       Editores tipados reutilizables (texto, email, fecha, entero...)
      DataTable.css
    DiferenciaFechas.tsx  Calculadora que usa diferenciaEnDias (Luxon)
  domain/types.ts       Estudiante, Asignatura (copiados del repo typescript)
  data/datos-iniciales.ts
  utils/
    fechas.ts           diferenciaEnDias y utilidades sobre Luxon
    colecciones.ts      aplicarCambios<T>
  App.tsx
docs/
  arquitectura-final.md
```

## Requisitos

- Node.js 20.19 o superior (lo exige Vite)
- npm

## Uso

```bash
npm install
npm run dev            # servidor de desarrollo en http://localhost:5173
npx tsc --noEmit       # comprobación de tipos de todo src/: 0 errores
npm run typecheck      # src/ + vite.config.ts
npm run build          # typecheck + build de producción en dist/
```

## Documentación

- [`docs/arquitectura-final.md`](docs/arquitectura-final.md): cómo los genéricos, las uniones discriminadas, `never` y los tipos de utilidad reducen los errores en tiempo de ejecución frente a JavaScript estándar.
