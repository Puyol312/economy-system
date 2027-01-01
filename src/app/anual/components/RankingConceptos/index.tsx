"use client";

import { useState } from "react";
import type { TipoMovimiento } from "@/types";
import { formatearMoneda, formatearPorcentaje } from "@/lib/format";
import styles from "./RankingConceptos.module.css";

export interface RankingConceptosProps {
  /** Totales por concepto, ordenados de mayor a menor. */
  conceptos: [string, number][];
  /** Total del año para ese tipo, base de los porcentajes. */
  total: number;
  tipo: TipoMovimiento;
}

const LIMITE_INICIAL = 10;

/** Títulos por tipo */
const TITULOS = {
  credito: "Principales créditos del año",
  debito: "Principales débitos del año",
};

/**
 * RankingConceptos
 *
 * Conceptos del año con su monto y el porcentaje que representan del
 * total. Se usa dos veces en `/anual`, una por tipo.
 */
export default function RankingConceptos({
  conceptos,
  total,
  tipo,
}: RankingConceptosProps) {
  const [verTodos, setVerTodos] = useState(false);

  const visibles = verTodos ? conceptos : conceptos.slice(0, LIMITE_INICIAL);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{TITULOS[tipo]}</p>

      {conceptos.length === 0 ? (
        <p className={styles.empty}>Sin movimientos</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.num}>#</th>
              <th className={styles.concepto}>Concepto</th>
              <th>Monto</th>
              <th>% del total</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map(([concepto, monto], i) => (
              <tr key={concepto}>
                <td className={styles.num}>{i + 1}</td>
                <td className={styles.concepto} title={concepto}>
                  {concepto}
                </td>
                <td className={styles[tipo]}>{formatearMoneda(monto)}</td>
                <td>{formatearPorcentaje((monto / total) * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {conceptos.length > LIMITE_INICIAL && (
        <button
          type="button"
          className={styles.verMas}
          onClick={() => setVerTodos((prev) => !prev)}
        >
          {verTodos ? "Ver menos" : `Ver ${conceptos.length - LIMITE_INICIAL} más`}
        </button>
      )}
    </div>
  );
}
