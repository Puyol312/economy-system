"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { ReporteDatosResponseDTO } from "@/types";
import {
  buscarMovimientos,
  ordenarMovimientos,
  type FiltrosMovimientos,
  type OrdenMovimientos,
} from "@/lib/filtrarMovimientos";

const FILTROS_INICIALES: FiltrosMovimientos = {
  texto: "",
  tipo: "todos",
  mesDesde: "",
  mesHasta: "",
  montoMin: null,
  montoMax: null,
};

const tieneFiltros = ({ texto, ...resto }: FiltrosMovimientos): boolean =>
  texto.trim() !== "" ||
  resto.tipo !== "todos" ||
  resto.mesDesde !== "" ||
  resto.mesHasta !== "" ||
  resto.montoMin !== null ||
  resto.montoMax !== null;

/**
 * useBusquedaMovimientos
 *
 * Maneja los filtros y el orden de `/datos`, y los aplica en el
 * cliente sobre el reporte ya cargado (sin pedirle nada nuevo al
 * backend). Los meses sin coincidencias no se devuelven.
 *
 * Los resultados usan una versión diferida de los filtros, para que
 * escribir en el buscador no se trabe mientras se renderiza la lista.
 */
export function useBusquedaMovimientos(reporte: ReporteDatosResponseDTO | null) {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [orden, setOrden] = useState<OrdenMovimientos>("recientes");

  const filtrosDiferidos = useDeferredValue(filtros);

  const meses = useMemo(() => {
    if (!reporte) return [];

    const mesesOrdenados =
      orden === "antiguos" ? reporte.meses : [...reporte.meses].reverse();

    return mesesOrdenados
      .map((mes) => ({
        mes,
        movimientos: ordenarMovimientos(
          buscarMovimientos(reporte.movimientosPorMes[mes], filtrosDiferidos),
          orden,
        ),
      }))
      .filter(({ movimientos }) => movimientos.length > 0);
  }, [reporte, filtrosDiferidos, orden]);

  const resultados = useMemo(
    () => meses.flatMap(({ movimientos }) => movimientos),
    [meses],
  );

  const actualizarFiltros = (cambios: Partial<FiltrosMovimientos>) =>
    setFiltros((prev) => ({ ...prev, ...cambios }));

  const limpiarFiltros = () => setFiltros(FILTROS_INICIALES);

  return {
    filtros,
    actualizarFiltros,
    limpiarFiltros,
    hayFiltros: tieneFiltros(filtrosDiferidos),
    orden,
    setOrden,
    meses,
    resultados,
  };
}
