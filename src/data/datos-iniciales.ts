import type { Asignatura, Estudiante } from "../domain/types";

export const estudiantesIniciales: Estudiante[] = [
  {
    id: "EST-001",
    dni: "12345678Z",
    nombre: "Lucía",
    apellidos: "Martín Sanz",
    email: "lucia.martin@universidad.es",
    fechaNacimiento: new Date(2001, 3, 12),
    fechaAlta: new Date(2024, 8, 2),
    telefono: "600111222",
  },
  {
    id: "EST-002",
    dni: "87654321X",
    nombre: "Diego",
    apellidos: "Romero Gil",
    email: "diego.romero@universidad.es",
    fechaNacimiento: new Date(1999, 10, 30),
    fechaAlta: new Date(2023, 8, 4),
  },
  {
    id: "EST-003",
    dni: "11223344B",
    nombre: "Sara",
    apellidos: "López Vidal",
    email: "sara.lopez@universidad.es",
    fechaNacimiento: new Date(2000, 1, 8),
    fechaAlta: new Date(2022, 8, 5),
  },
];

export const asignaturasIniciales: Asignatura[] = [
  {
    id: "ASG-001",
    codigo: "ASIR-ISO",
    nombre: "Implantación de Sistemas Operativos",
    creditos: 12,
    curso: 1,
    periodo: "ANUAL",
    tipo: "OBLIGATORIA",
  },
  {
    id: "ASG-002",
    codigo: "ASIR-PAR",
    nombre: "Planificación y Administración de Redes",
    creditos: 12,
    curso: 1,
    periodo: "ANUAL",
    tipo: "OBLIGATORIA",
  },
  {
    id: "ASG-003",
    codigo: "ASIR-SAD",
    nombre: "Seguridad y Alta Disponibilidad",
    creditos: 6,
    curso: 2,
    periodo: "PRIMER_CUATRIMESTRE",
    tipo: "OBLIGATORIA",
  },
  {
    id: "ASG-004",
    codigo: "ASIR-IAW",
    nombre: "Implantación de Aplicaciones Web",
    creditos: 6,
    curso: 2,
    periodo: "SEGUNDO_CUATRIMESTRE",
    tipo: "OPTATIVA",
  },
];
