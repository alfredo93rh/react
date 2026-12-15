/*
 * Tipos del dominio universitario.
 * Copiados del repositorio `typescript` (modulo-2/src/domain/types) para que
 * este proyecto sea independiente, tal como pide el enunciado.
 */

export type UUID = string;
export type Curso = 1 | 2 | 3 | 4;
export type Periodo = "PRIMER_CUATRIMESTRE" | "SEGUNDO_CUATRIMESTRE" | "ANUAL";
export type TipoAsignatura = "BASICA" | "OBLIGATORIA" | "OPTATIVA";

export interface Estudiante {
  readonly id: UUID;
  readonly dni: string;
  nombre: string;
  apellidos: string;
  email: string;
  fechaNacimiento: Date;
  readonly fechaAlta: Date;
  telefono?: string;
}

export interface Asignatura {
  readonly id: UUID;
  readonly codigo: string;
  nombre: string;
  creditos: number;
  curso: Curso;
  periodo: Periodo;
  tipo: TipoAsignatura;
}
