import { formatearMes, formatearMoneda } from "@/lib/format";
import Variacion from "@/components/Variacion";
import styles from "./TablaMensual.module.css";

export interface TablaMensualProps {
  creditosPorMes: Record<string, number>;
  debitosPorMes: Record<string, number>;
  balancePorMes: Record<string, number>;
}

/**
 * TablaMensual
 *
 * Detalle mes a mes de `/anual`. Cada variación compara contra el mes
 * anterior con movimientos; el primero no tiene con qué compararse.
 */
export default function TablaMensual({
  creditosPorMes,
  debitosPorMes,
  balancePorMes,
}: TablaMensualProps) {
  const meses = Object.keys(balancePorMes).sort();

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Detalle por mes</p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.mes}>Mes</th>
            <th>Créditos</th>
            <th>Variación</th>
            <th>Débitos</th>
            <th>Variación</th>
            <th>Balance</th>
          </tr>
        </thead>
        <tbody>
          {meses.map((mes, i) => {
            const mesAnterior = i > 0 ? meses[i - 1] : null;
            const balance = balancePorMes[mes];

            return (
              <tr key={mes}>
                <td className={styles.mes}>{formatearMes(mes)}</td>
                <td className={styles.credito}>{formatearMoneda(creditosPorMes[mes])}</td>
                <td>
                  <Variacion
                    anterior={mesAnterior ? creditosPorMes[mesAnterior] : null}
                    actual={creditosPorMes[mes]}
                  />
                </td>
                <td className={styles.debito}>{formatearMoneda(debitosPorMes[mes])}</td>
                <td>
                  <Variacion
                    anterior={mesAnterior ? debitosPorMes[mesAnterior] : null}
                    actual={debitosPorMes[mes]}
                    subirEsNegativo
                  />
                </td>
                <td className={balance >= 0 ? styles.credito : styles.debito}>
                  {formatearMoneda(balance)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
