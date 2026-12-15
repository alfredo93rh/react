import { useState } from "react";
import { DateTime } from "luxon";
import { desdeTextoISO, diferenciaEnDias } from "../utils/fechas";

/** Resultado del cálculo: unión discriminada por `estado`. */
type Resultado =
  | { estado: "INCOMPLETO" }
  | { estado: "OK"; dias: number }
  | { estado: "ERROR"; mensaje: string };

function calcular(textoInicio: string, textoFin: string): Resultado {
  if (textoInicio === "" || textoFin === "") {
    return { estado: "INCOMPLETO" };
  }
  const inicio = desdeTextoISO(textoInicio);
  const fin = desdeTextoISO(textoFin);
  if (inicio === null || fin === null) {
    return { estado: "ERROR", mensaje: "Alguna de las fechas no es válida." };
  }
  return { estado: "OK", dias: diferenciaEnDias(inicio, fin) };
}

function describir(resultado: Resultado): string {
  switch (resultado.estado) {
    case "INCOMPLETO":
      return "Elige las dos fechas.";
    case "ERROR":
      return resultado.mensaje;
    case "OK": {
      const { dias } = resultado;
      if (dias === 0) return "Es el mismo día.";
      const absoluto = Math.abs(dias);
      const unidad = absoluto === 1 ? "día" : "días";
      return dias > 0
        ? `Hay ${absoluto} ${unidad} de diferencia.`
        : `La fecha final es ${absoluto} ${unidad} anterior a la inicial.`;
    }
    default: {
      const comprobacionExhaustiva: never = resultado;
      return comprobacionExhaustiva;
    }
  }
}

/** Pequeña calculadora que usa la función utilitaria `diferenciaEnDias` (Luxon). */
export function DiferenciaFechas() {
  const hoy = DateTime.now().toISODate() ?? "";
  const [inicio, setInicio] = useState<string>("2025-09-15");
  const [fin, setFin] = useState<string>(hoy);

  const resultado = calcular(inicio, fin);

  return (
    <section className="calculadora">
      <h2>Diferencia entre fechas</h2>
      <div className="calculadora-campos">
        <label>
          Fecha inicial
          <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </label>
        <label>
          Fecha final
          <input type="date" value={fin} onChange={(e) => setFin(e.target.value)} />
        </label>
      </div>
      <p className={resultado.estado === "ERROR" ? "calculadora-error" : "calculadora-resultado"}>
        {describir(resultado)}
      </p>
    </section>
  );
}
