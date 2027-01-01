import type { Movimiento, ReporteAnualResponseDTO } from "@/types";

import {
  calcularBalancePorMes,
  calcularSaldoAcumulado,
  obtenerAcumulado,
  obtenerTotalesPorMes,
} from "./calculations/monthly";
import { agruparPorConcepto } from "./calculations/concepts";
import { redondearMonto } from "@/lib/money";

export const generarReporteAnual = (
  movimientos: Movimiento[],
): ReporteAnualResponseDTO => {
  const saldoAcumulado = calcularSaldoAcumulado(movimientos);

  const balancePorMes = calcularBalancePorMes(movimientos);
  const creditosPorMes = obtenerTotalesPorMes(movimientos, "credito");
  const debitosPorMes = obtenerTotalesPorMes(movimientos, "debito");

  const totalCreditos = obtenerAcumulado(creditosPorMes);
  const totalDebitos = obtenerAcumulado(debitosPorMes);

  const balanceAnual = obtenerAcumulado(balancePorMes);
  const mesesPorBalance = Object.entries(balancePorMes)
    .sort(([, a], [, b]) => b - a)
    .map(([mes]) => mes);
  const cantidadMeses = mesesPorBalance.length;
  const mejorMes = mesesPorBalance[0] ?? "";
  const peorMes = mesesPorBalance[cantidadMeses - 1] ?? "";

  const tasaAhorro = totalCreditos > 0 ? (balanceAnual / totalCreditos) * 100 : null;
  const promedioDebitos =
    cantidadMeses > 0 ? redondearMonto(totalDebitos / cantidadMeses) : 0;

  return {
    balancePorMes,
    saldoAcumulado,
    creditosPorMes,
    debitosPorMes,
    totalCreditos,
    totalDebitos,
    balanceAnual,
    mejorMes,
    peorMes,
    tasaAhorro,
    promedioDebitos,
    creditos: agruparPorConcepto(movimientos, "credito"),
    debitos: agruparPorConcepto(movimientos, "debito"),
  };
};
