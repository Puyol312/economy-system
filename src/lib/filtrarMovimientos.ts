import type { Movimiento, TipoMovimiento } from "@/types";

/**
 * filtrarPorConceptosExcluidos
 *
 * Devuelve los movimientos que NO pertenecen a un concepto excluido.
 * Créditos y débitos se filtran con sets independientes, para que
 * un mismo nombre de concepto pueda excluirse de uno sin afectar
 * al otro.
 *
 * @example
 * filtrarPorConceptosExcluidos(
 *   movimientos,
 *   new Set(),           // sin créditos excluidos
 *   new Set(["Ahorros"]), // "Ahorros" excluido de débitos
 * );
 */
export const filtrarPorConceptosExcluidos = (
  movimientos: Movimiento[],
  excluidosCreditos: Set<string>,
  excluidosDebitos: Set<string>,
): Movimiento[] => {
  return movimientos.filter((mov) => {
    const excluidos = mov.tipo === "credito" ? excluidosCreditos : excluidosDebitos;
    return !excluidos.has(mov.concepto);
  });
};

export interface FiltrosMovimientos {
  texto: string;
  tipo: TipoMovimiento | "todos";
  /** Mes inicial "YYYY-MM" (inclusive). Vacío = sin límite. */
  mesDesde: string;
  /** Mes final "YYYY-MM" (inclusive). Vacío = sin límite. */
  mesHasta: string;
  montoMin: number | null;
  montoMax: number | null;
}

export type OrdenMovimientos = "recientes" | "antiguos" | "mayor-monto" | "menor-monto";

/** Pasa a minúsculas y quita tildes, para comparar texto sin distinguirlos. */
const normalizarTexto = (texto: string): string =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * buscarMovimientos
 *
 * Devuelve los movimientos que cumplen TODOS los filtros. El texto se
 * busca en concepto, descripción, asunto oficial y número de documento:
 * cada palabra tiene que aparecer en alguno de esos campos, en
 * cualquier orden.
 *
 * @example
 * buscarMovimientos(movimientos, { ...filtros, texto: "credito visa" });
 * // encuentra "VISA - Pago de Crédito"
 */
export const buscarMovimientos = (
  movimientos: Movimiento[],
  { texto, tipo, mesDesde, mesHasta, montoMin, montoMax }: FiltrosMovimientos,
): Movimiento[] => {
  const palabras = normalizarTexto(texto).split(/\s+/).filter(Boolean);

  return movimientos.filter((mov) => {
    const mes = mov.dia.slice(0, 7);

    if (tipo !== "todos" && mov.tipo !== tipo) return false;
    if (mesDesde && mes < mesDesde) return false;
    if (mesHasta && mes > mesHasta) return false;
    if (montoMin !== null && mov.monto < montoMin) return false;
    if (montoMax !== null && mov.monto > montoMax) return false;
    if (palabras.length === 0) return true;

    const contenido = normalizarTexto(
      [mov.concepto, mov.descripcion, mov.asuntoOficial, mov.nroDocumento]
        .filter(Boolean)
        .join(" "),
    );
    return palabras.every((palabra) => contenido.includes(palabra));
  });
};

const COMPARADORES: Record<OrdenMovimientos, (a: Movimiento, b: Movimiento) => number> = {
  recientes: (a, b) => b.dia.localeCompare(a.dia),
  antiguos: (a, b) => a.dia.localeCompare(b.dia),
  "mayor-monto": (a, b) => b.monto - a.monto,
  "menor-monto": (a, b) => a.monto - b.monto,
};

/** Devuelve una copia ordenada, sin modificar el array original. */
export const ordenarMovimientos = (
  movimientos: Movimiento[],
  orden: OrdenMovimientos,
): Movimiento[] => [...movimientos].sort(COMPARADORES[orden]);
