import { formatearMes, formatearMoneda, formatearPorcentaje } from "@/lib/format";
import styles from "./ResumenAnual.module.css";

/**
 * Datos necesarios para mostrar el resumen anual.
 */
export interface ResumenAnualProps {
  /**
   * Total acumulado de créditos del año.
   * Proviene de `obtenerAcumulado(obtenerTotalesPorMes(data, "credito"))`.
   */
  totalCreditos: number;

  /**
   * Total acumulado de débitos del año.
   * Proviene de `obtenerAcumulado(obtenerTotalesPorMes(data, "debito"))`.
   */
  totalDebitos: number;

  /**
   * Balance neto anual (créditos - débitos).
   * Proviene de `obtenerAcumulado(calcularBalancePorMes(data))`.
   */
  balanceAnual: number;

  /**
   * Mes con el mejor balance del año en formato "YYYY-MM".
   * Se obtiene ordenando `calcularBalancePorMes` y tomando el máximo.
   * @example "2026-04"
   */
  mejorMes: string;

  /** Mes con el peor balance del año en formato "YYYY-MM". */
  peorMes: string;

  /** Porcentaje de los créditos que no se gastó, o `null` si no hay créditos. */
  tasaAhorro: number | null;

  /** Promedio de débitos por mes con movimientos. */
  promedioDebitos: number;
}

/**
 * ResumenAnual
 *
 * Grilla de tarjetas con los indicadores del año: totales, balance,
 * tasa de ahorro, promedio mensual de débitos, y mejor y peor mes.
 * Los valores llegan calculados desde `generarReporteAnual`.
 */
export default function ResumenAnual({
  totalCreditos,
  totalDebitos,
  balanceAnual,
  mejorMes,
  peorMes,
  tasaAhorro,
  promedioDebitos,
}: ResumenAnualProps) {
  const balancePositivo = balanceAnual >= 0;

  const tarjetas = [
    {
      label: "Total créditos",
      value: formatearMoneda(totalCreditos),
      colorClass: styles.credito,
    },
    {
      label: "Total débitos",
      value: formatearMoneda(totalDebitos),
      colorClass: styles.debito,
    },
    {
      label: "Balance anual",
      value: formatearMoneda(balanceAnual),
      colorClass: balancePositivo ? styles.credito : styles.debito,
    },
    {
      label: "Tasa de ahorro",
      value: tasaAhorro === null ? "—" : formatearPorcentaje(tasaAhorro),
      colorClass: balancePositivo ? styles.credito : styles.debito,
    },
    {
      label: "Promedio mensual de débitos",
      value: formatearMoneda(promedioDebitos),
      colorClass: styles.debito,
    },
    {
      label: "Mejor mes",
      value: formatearMes(mejorMes),
      colorClass: styles.neutral,
    },
    {
      label: "Peor mes",
      value: formatearMes(peorMes),
      colorClass: styles.neutral,
    },
  ];

  return (
    <div className={styles.grid}>
      {tarjetas.map(({ label, value, colorClass }) => (
        <div key={label} className={styles.card}>
          <p className={styles.label}>{label}</p>
          <p className={`${styles.value} ${colorClass}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}
