export type ReporteAnualResponseDTO = {
  balancePorMes: Record<string, number>;
  saldoAcumulado: Record<string, number>;

  creditosPorMes: Record<string, number>;
  debitosPorMes: Record<string, number>;

  totalCreditos: number;
  totalDebitos: number;

  balanceAnual: number;
  mejorMes: string;
  peorMes: string;

  /** Porcentaje de los créditos que no se gastó. `null` si no hay créditos. */
  tasaAhorro: number | null;
  /** Promedio de débitos por mes, contando solo los meses con movimientos. */
  promedioDebitos: number;

  /** Totales por concepto, ordenados de mayor a menor. */
  creditos: [string, number][];
  debitos: [string, number][];
};
