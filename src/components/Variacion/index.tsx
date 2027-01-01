import { formatearVariacion } from "@/lib/format";
import { calcularVariacion } from "@/services/reports/calculations/variacion";
import styles from "./Variacion.module.css";

export interface VariacionProps {
  /** `null` si no hay un valor anterior con el cual comparar. */
  anterior: number | null;
  actual: number;
  /** Si subir es una mala noticia (ej. débitos), invierte los colores. */
  subirEsNegativo?: boolean;
}

/**
 * Variacion
 *
 * Variación porcentual entre dos valores: verde si es favorable,
 * roja si es desfavorable y sin color si no cambió o no es calculable.
 */
export default function Variacion({
  anterior,
  actual,
  subirEsNegativo = false,
}: VariacionProps) {
  const variacion = anterior === null ? null : calcularVariacion(anterior, actual);

  if (!variacion) return <span>{formatearVariacion(variacion)}</span>;

  const esFavorable = subirEsNegativo ? variacion < 0 : variacion > 0;

  return (
    <span className={esFavorable ? styles.favorable : styles.desfavorable}>
      {formatearVariacion(variacion)}
    </span>
  );
}
