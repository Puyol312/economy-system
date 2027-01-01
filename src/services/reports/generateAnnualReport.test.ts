import test from "ava";

import { generarReporteAnual } from "./generateAnnualReport";

import type { Movimiento } from "@/types";

const movimientos: Movimiento[] = [
  {
    dia: "2026-01-05",
    concepto: "Sueldo",
    monto: 50000,
    tipo: "credito",
  },
  {
    dia: "2026-01-10",
    concepto: "Alquiler",
    monto: 20000,
    tipo: "debito",
  },
  {
    dia: "2026-01-15",
    concepto: "Supermercado",
    monto: 8000,
    tipo: "debito",
  },
  {
    dia: "2026-02-03",
    concepto: "Sueldo",
    monto: 50000,
    tipo: "credito",
  },
  {
    dia: "2026-02-08",
    concepto: "Restaurante",
    monto: 6000,
    tipo: "debito",
  },
  {
    dia: "2026-03-01",
    concepto: "Sueldo",
    monto: 50000,
    tipo: "credito",
  },
  {
    dia: "2026-03-15",
    concepto: "Gym",
    monto: 3000,
    tipo: "debito",
  },
];

test("generarReporteAnual - debería generar correctamente el reporte anual", (t) => {
  const resultado = generarReporteAnual(movimientos);

  t.is(resultado.totalCreditos, 150000);
  t.is(resultado.totalDebitos, 37000);
  t.is(resultado.balanceAnual, 113000);

  t.is(typeof resultado.saldoAcumulado, "object");
  t.is(typeof resultado.balancePorMes, "object");
  t.is(typeof resultado.creditosPorMes, "object");
  t.is(typeof resultado.debitosPorMes, "object");
  t.is(typeof resultado.mejorMes, "string");
});

test("generarReporteAnual - debería devolver un reporte vacío cuando no hay movimientos", (t) => {
  const resultado = generarReporteAnual([]);

  t.deepEqual(resultado.balancePorMes, {});
  t.deepEqual(resultado.saldoAcumulado, {});
  t.deepEqual(resultado.creditosPorMes, {});
  t.deepEqual(resultado.debitosPorMes, {});

  t.is(resultado.totalCreditos, 0);
  t.is(resultado.totalDebitos, 0);
  t.is(resultado.balanceAnual, 0);
  t.is(resultado.mejorMes, "");
  t.is(resultado.peorMes, "");
  t.is(resultado.tasaAhorro, null);
  t.is(resultado.promedioDebitos, 0);
  t.deepEqual(resultado.creditos, []);
  t.deepEqual(resultado.debitos, []);
});

test("generarReporteAnual - calcula mejor y peor mes según el balance", (t) => {
  const resultado = generarReporteAnual(movimientos);

  t.is(resultado.mejorMes, "2026-03");
  t.is(resultado.peorMes, "2026-01");
});

test("generarReporteAnual - agrupa los conceptos de todo el año de mayor a menor", (t) => {
  const resultado = generarReporteAnual(movimientos);

  t.deepEqual(resultado.creditos, [["Sueldo", 150000]]);
  t.deepEqual(resultado.debitos, [
    ["Alquiler", 20000],
    ["Supermercado", 8000],
    ["Restaurante", 6000],
    ["Gym", 3000],
  ]);
});

test("generarReporteAnual - el promedio mensual de débitos conserva los centavos", (t) => {
  // 37000 / 3 meses = 12333,333...
  t.is(generarReporteAnual(movimientos).promedioDebitos, 12333.33);
});

test("generarReporteAnual - calcula la tasa de ahorro sobre los créditos", (t) => {
  const conAhorro: Movimiento[] = [
    { dia: "2026-01-05", concepto: "Sueldo", monto: 1000, tipo: "credito" },
    { dia: "2026-01-10", concepto: "Alquiler", monto: 750, tipo: "debito" },
  ];
  const conDeficit: Movimiento[] = [
    ...conAhorro,
    { dia: "2026-02-10", concepto: "Alquiler", monto: 750, tipo: "debito" },
  ];

  t.is(generarReporteAnual(conAhorro).tasaAhorro, 25);
  t.is(generarReporteAnual(conDeficit).tasaAhorro, -50);
  t.is(generarReporteAnual([conAhorro[1]]).tasaAhorro, null);
});
