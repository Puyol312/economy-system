import type { Movimiento } from "@/types";
import { formatearMoneda } from "@/lib/format";
import { redondearMonto } from "@/lib/money";
import { calcularBalance, sumarPorTipo } from "@/services/reports/calculations/balance";
import styles from "./ResumenBusqueda.module.css";

export interface ResumenBusquedaProps {
  /** Movimientos que cumplen los filtros activos. */
  movimientos: Movimiento[];
  onLimpiar: () => void;
}

/**
 * ResumenBusqueda
 *
 * Cantidad y totales de los movimientos encontrados. Si hay créditos
 * y débitos muestra el balance; si hay de un solo tipo, el balance
 * repetiría el total, así que muestra el promedio por movimiento.
 */
export default function ResumenBusqueda({
  movimientos,
  onLimpiar,
}: ResumenBusquedaProps) {
  const cantidad = movimientos.length;
  const totalCreditos = sumarPorTipo(movimientos, "credito");
  const totalDebitos = sumarPorTipo(movimientos, "debito");
  const hayAmbosTipos = totalCreditos > 0 && totalDebitos > 0;

  return (
    <div className={styles.wrapper}>
      <div className={styles.datos} role="status">
        {cantidad === 0 ? (
          <span>Ningún movimiento coincide con los filtros.</span>
        ) : (
          <>
            <span>
              {cantidad} movimiento{cantidad !== 1 ? "s" : ""}
            </span>
            {totalCreditos > 0 && (
              <span>
                Créditos{" "}
                <strong className={styles.credito}>
                  {formatearMoneda(totalCreditos)}
                </strong>
              </span>
            )}
            {totalDebitos > 0 && (
              <span>
                Débitos{" "}
                <strong className={styles.debito}>{formatearMoneda(totalDebitos)}</strong>
              </span>
            )}
            <span>
              {hayAmbosTipos ? "Balance" : "Promedio"}{" "}
              <strong className={styles.neutral}>
                {formatearMoneda(
                  hayAmbosTipos
                    ? calcularBalance(movimientos)
                    : redondearMonto((totalCreditos + totalDebitos) / cantidad),
                )}
              </strong>
            </span>
          </>
        )}
      </div>

      <button type="button" className={styles.limpiar} onClick={onLimpiar}>
        Limpiar filtros
      </button>
    </div>
  );
}
