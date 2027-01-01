import type { FiltrosMovimientos, OrdenMovimientos } from "@/lib/filtrarMovimientos";
import { formatearMes } from "@/lib/format";
import styles from "./BarraFiltros.module.css";

export interface BarraFiltrosProps {
  /** Meses disponibles "YYYY-MM", en orden ascendente. */
  meses: string[];
  filtros: FiltrosMovimientos;
  orden: OrdenMovimientos;
  onFiltrosChange: (cambios: Partial<FiltrosMovimientos>) => void;
  onOrdenChange: (orden: OrdenMovimientos) => void;
}

const leerMonto = (valor: string): number | null => (valor === "" ? null : Number(valor));

/**
 * BarraFiltros
 *
 * Buscador y filtros de `/datos`. No guarda estado ni filtra: solo
 * muestra los valores actuales y avisa los cambios. Los selects de
 * meses no ofrecen opciones que dejarían el rango invertido.
 */
export default function BarraFiltros({
  meses,
  filtros,
  orden,
  onFiltrosChange,
  onOrdenChange,
}: BarraFiltrosProps) {
  const { texto, tipo, mesDesde, mesHasta, montoMin, montoMax } = filtros;

  return (
    <div className={styles.wrapper} role="search">
      <input
        type="search"
        className={styles.control}
        value={texto}
        onChange={(e) => onFiltrosChange({ texto: e.target.value })}
        placeholder="Buscar por concepto, descripción o nro. de documento"
        aria-label="Buscar movimientos"
      />

      <div className={styles.grid}>
        <label className={styles.campo}>
          Tipo
          <select
            className={styles.control}
            value={tipo}
            onChange={(e) =>
              onFiltrosChange({ tipo: e.target.value as FiltrosMovimientos["tipo"] })
            }
          >
            <option value="todos">Todos</option>
            <option value="credito">Créditos</option>
            <option value="debito">Débitos</option>
          </select>
        </label>

        <label className={styles.campo}>
          Desde
          <select
            className={styles.control}
            value={mesDesde}
            onChange={(e) => onFiltrosChange({ mesDesde: e.target.value })}
          >
            <option value="">Primer mes</option>
            {meses
              .filter((mes) => !mesHasta || mes <= mesHasta)
              .map((mes) => (
                <option key={mes} value={mes}>
                  {formatearMes(mes)}
                </option>
              ))}
          </select>
        </label>

        <label className={styles.campo}>
          Hasta
          <select
            className={styles.control}
            value={mesHasta}
            onChange={(e) => onFiltrosChange({ mesHasta: e.target.value })}
          >
            <option value="">Último mes</option>
            {meses
              .filter((mes) => !mesDesde || mes >= mesDesde)
              .map((mes) => (
                <option key={mes} value={mes}>
                  {formatearMes(mes)}
                </option>
              ))}
          </select>
        </label>

        <label className={styles.campo}>
          Monto mínimo
          <input
            type="number"
            min="0"
            step="0.01"
            className={styles.control}
            value={montoMin ?? ""}
            onChange={(e) => onFiltrosChange({ montoMin: leerMonto(e.target.value) })}
          />
        </label>

        <label className={styles.campo}>
          Monto máximo
          <input
            type="number"
            min="0"
            step="0.01"
            className={styles.control}
            value={montoMax ?? ""}
            onChange={(e) => onFiltrosChange({ montoMax: leerMonto(e.target.value) })}
          />
        </label>

        <label className={styles.campo}>
          Ordenar por
          <select
            className={styles.control}
            value={orden}
            onChange={(e) => onOrdenChange(e.target.value as OrdenMovimientos)}
          >
            <option value="recientes">Más recientes</option>
            <option value="antiguos">Más antiguos</option>
            <option value="mayor-monto">Mayor monto del mes</option>
            <option value="menor-monto">Menor monto del mes</option>
          </select>
        </label>
      </div>
    </div>
  );
}
