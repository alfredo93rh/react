import { useState } from "react";
import { DataTable } from "./components/DataTable/DataTable";
import {
  editorEmail,
  editorEntero,
  editorFecha,
  editorLiteralNumerico,
  editorTexto,
  editorTextoOpcional,
} from "./components/DataTable/editores";
import type { Columna } from "./components/DataTable/tipos";
import { DiferenciaFechas } from "./components/DiferenciaFechas";
import { asignaturasIniciales, estudiantesIniciales } from "./data/datos-iniciales";
import type { Asignatura, Curso, Estudiante, Periodo, TipoAsignatura } from "./domain/types";
import { aplicarCambios } from "./utils/colecciones";
import { diferenciaEnDias, formatearFecha } from "./utils/fechas";
import "./App.css";

// Record<K, V>: diccionarios completos. Si se añade un nuevo Periodo o
// TipoAsignatura y no se añade aquí su etiqueta, el código no compila.
const etiquetasPeriodo: Record<Periodo, string> = {
  PRIMER_CUATRIMESTRE: "1.er cuatrimestre",
  SEGUNDO_CUATRIMESTRE: "2.º cuatrimestre",
  ANUAL: "Anual",
};

const etiquetasTipo: Record<TipoAsignatura, string> = {
  BASICA: "Básica",
  OBLIGATORIA: "Obligatoria",
  OPTATIVA: "Optativa",
};

const cursos: readonly Curso[] = [1, 2, 3, 4];

// Las claves de las columnas se comprueban contra la interfaz: `clave: "emial"` no compilaría.
const columnasEstudiantes: Columna<Estudiante>[] = [
  { clave: "id", titulo: "ID" },
  { clave: "nombre", titulo: "Nombre", editor: editorTexto },
  { clave: "apellidos", titulo: "Apellidos", editor: editorTexto },
  { clave: "email", titulo: "Email", editor: editorEmail },
  { clave: "fechaNacimiento", titulo: "Nacimiento", editor: editorFecha },
  { clave: "telefono", titulo: "Teléfono", editor: editorTextoOpcional },
  {
    clave: "fechaAlta",
    titulo: "Alta",
    // `fecha` se infiere como Date porque la columna es "fechaAlta".
    renderizar: (fecha) => `${formatearFecha(fecha)} (hace ${diferenciaEnDias(fecha, new Date())} días)`,
  },
];

const columnasAsignaturas: Columna<Asignatura>[] = [
  { clave: "codigo", titulo: "Código" },
  { clave: "nombre", titulo: "Nombre", editor: editorTexto },
  {
    clave: "creditos",
    titulo: "Créditos",
    editor: editorEntero(1, 30),
    renderizar: (creditos) => `${creditos} ECTS`, // `creditos` es number
  },
  {
    clave: "curso",
    titulo: "Curso",
    editor: editorLiteralNumerico(cursos),
    renderizar: (curso) => `${curso}.º`,
  },
  { clave: "periodo", titulo: "Periodo", renderizar: (periodo) => etiquetasPeriodo[periodo] },
  { clave: "tipo", titulo: "Tipo", renderizar: (tipo) => etiquetasTipo[tipo] },
];

export default function App() {
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>(estudiantesIniciales);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>(asignaturasIniciales);
  const [ultimoCambio, setUltimoCambio] = useState<string | null>(null);

  function registrarCambio(id: string, cambios: object): void {
    const campos = Object.keys(cambios);
    setUltimoCambio(
      campos.length === 0
        ? `${id}: guardado sin cambios.`
        : `${id}: se han actualizado ${campos.join(", ")}.`,
    );
  }

  function guardarEstudiante(id: Estudiante["id"], cambios: Partial<Estudiante>): void {
    setEstudiantes((previos) => aplicarCambios(previos, id, cambios));
    registrarCambio(id, cambios);
  }

  function guardarAsignatura(id: Asignatura["id"], cambios: Partial<Asignatura>): void {
    setAsignaturas((previas) => aplicarCambios(previas, id, cambios));
    registrarCambio(id, cambios);
  }

  return (
    <main className="app">
      <header className="app-cabecera">
        <h1>Gestión universitaria</h1>
        <p>
          Práctica 4 · Laboratorio 3 — <code>DataTable&lt;T&gt;</code> genérico con React y TypeScript
        </p>
      </header>

      {ultimoCambio !== null && (
        <p className="app-aviso" role="status">
          {ultimoCambio}
        </p>
      )}

      <DataTable<Estudiante>
        titulo="Estudiantes"
        datos={estudiantes}
        columnas={columnasEstudiantes}
        onGuardar={guardarEstudiante}
      />

      <DataTable<Asignatura>
        titulo="Asignaturas"
        datos={asignaturas}
        columnas={columnasAsignaturas}
        onGuardar={guardarAsignatura}
      />

      <DiferenciaFechas />
    </main>
  );
}
