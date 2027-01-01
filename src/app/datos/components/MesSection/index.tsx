"use client";

import type { Movimiento } from "@/types";
import MovimientoCard from "@/components/MovimientoCard";
import styles from "./MesSection.module.css";
import { useState } from "react";
import { formatearMes, formatearMoneda } from "@/lib/format";
import { sumarPorTipo } from "@/services/reports/calculations/balance";
/**
 * MesSectionProps
 */
export interface MesSectionProps {
  /**
   * Mes en formato "YYYY-MM".
   * @example "2026-04"
   */
  mes: string;

  /**
   * Movimientos del mes a mostrar, ya filtrados y ordenados.
   */
  movimientos: Movimiento[];

  /**
   * Muestra la lista completa, sin el límite inicial ni "Ver más".
   * Se usa al filtrar, para no ocultar coincidencias.
   */
  mostrarTodos?: boolean;
}
/**
 * MesSection
 *
 * Sección que agrupa todas las cards de movimientos de un mes.
 * Muestra un header con el nombre del mes y la cantidad de
 * movimientos, seguido de una lista de `MovimientoCard`.
 *
 * Se usa en la página `/datos` para renderizar todos los meses
 * disponibles uno debajo del otro.
 *
 * @example
 * ```tsx
 * <MesSection mes="2026-04" movimientos={movimientosPorMes["2026-04"]} />
 * ```
 */
export default function MesSection({
  mes,
  movimientos,
  mostrarTodos = false,
}: MesSectionProps) {
  const LIMITE_INICIAL = 4;

  const [verTodos, setVerTodos] = useState(false);

  const movimientosVisibles =
    verTodos || mostrarTodos ? movimientos : movimientos.slice(0, LIMITE_INICIAL);

  const hayMas = !mostrarTodos && movimientos.length > LIMITE_INICIAL;
  const totalCreditos = sumarPorTipo(movimientos, "credito");
  const totalDebitos = sumarPorTipo(movimientos, "debito");

  return (
    <section className={styles.section}>
      {/* Header del mes */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2 className={styles.titulo}>{formatearMes(mes)}</h2>
          <span className={styles.cantidad}>
            {movimientos.length} movimiento{movimientos.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.credito}>+{formatearMoneda(totalCreditos)}</span>
          <span className={styles.debito}>-{formatearMoneda(totalDebitos)}</span>
        </div>
      </div>

      {/* Lista de cards */}
      <div className={styles.lista}>
        {movimientosVisibles.map((mov, i) => (
          <MovimientoCard key={`${mov.dia}-${mov.concepto}-${i}`} movimiento={mov} />
        ))}
      </div>

      {hayMas && (
        <button className={styles.verMas} onClick={() => setVerTodos((prev) => !prev)}>
          {verTodos ? "Ver menos" : `Ver ${movimientos.length - LIMITE_INICIAL} más`}
        </button>
      )}
    </section>
  );
}
