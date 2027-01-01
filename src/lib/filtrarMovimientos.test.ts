import test from "ava";
import {
  buscarMovimientos,
  filtrarPorConceptosExcluidos,
  ordenarMovimientos,
  type FiltrosMovimientos,
} from "./filtrarMovimientos";
import type { Movimiento } from "@/types";

const movimientos: Movimiento[] = [
  { dia: "2026-04-01", concepto: "Sueldo", monto: 50000, tipo: "credito" },
  { dia: "2026-04-02", concepto: "Ahorros", monto: 5000, tipo: "credito" },
  { dia: "2026-04-05", concepto: "Alquiler", monto: 18000, tipo: "debito" },
  { dia: "2026-04-06", concepto: "Ahorros", monto: 10000, tipo: "debito" },
];

test("sin conceptos excluidos, devuelve todos los movimientos", (t) => {
  const resultado = filtrarPorConceptosExcluidos(movimientos, new Set(), new Set());
  t.is(resultado.length, 4);
});

test("excluye solo el tipo indicado, no ambos", (t) => {
  const resultado = filtrarPorConceptosExcluidos(
    movimientos,
    new Set(),
    new Set(["Ahorros"]),
  );

  // El débito "Ahorros" se excluye, pero el crédito "Ahorros" queda.
  t.is(resultado.length, 3);
  t.true(resultado.some((m) => m.concepto === "Ahorros" && m.tipo === "credito"));
  t.false(resultado.some((m) => m.concepto === "Ahorros" && m.tipo === "debito"));
});

test("un mismo nombre de concepto puede excluirse de ambos tipos a la vez", (t) => {
  const resultado = filtrarPorConceptosExcluidos(
    movimientos,
    new Set(["Ahorros"]),
    new Set(["Ahorros"]),
  );

  t.is(resultado.length, 2);
  t.false(resultado.some((m) => m.concepto === "Ahorros"));
});

test("no afecta movimientos de otros conceptos", (t) => {
  const resultado = filtrarPorConceptosExcluidos(
    movimientos,
    new Set(),
    new Set(["Alquiler"]),
  );

  t.is(resultado.length, 3);
  t.true(resultado.some((m) => m.concepto === "Sueldo"));
  t.true(resultado.some((m) => m.concepto === "Ahorros" && m.tipo === "credito"));
  t.true(resultado.some((m) => m.concepto === "Ahorros" && m.tipo === "debito"));
});

test("array vacío devuelve array vacío", (t) => {
  t.deepEqual(filtrarPorConceptosExcluidos([], new Set(["X"]), new Set()), []);
});

// ─── buscarMovimientos ────────────────────────────────────────────────────────
const sinFiltros: FiltrosMovimientos = {
  texto: "",
  tipo: "todos",
  mesDesde: "",
  mesHasta: "",
  montoMin: null,
  montoMax: null,
};

const historial: Movimiento[] = [
  {
    dia: "2026-03-10",
    concepto: "VISA",
    monto: 1250.4,
    tipo: "debito",
    descripcion: "Pago de Crédito",
    nroDocumento: "A-778",
  },
  { dia: "2026-04-01", concepto: "Sueldo", monto: 50000, tipo: "credito" },
  {
    dia: "2026-05-02",
    concepto: "Farmacia",
    monto: 300.35,
    tipo: "debito",
    asuntoOficial: "Farmashop SA",
  },
];

const buscar = (filtros: Partial<FiltrosMovimientos>) =>
  buscarMovimientos(historial, { ...sinFiltros, ...filtros }).map((m) => m.concepto);

test("buscarMovimientos — sin filtros devuelve todos", (t) => {
  t.deepEqual(buscar({}), ["VISA", "Sueldo", "Farmacia"]);
  t.deepEqual(buscar({ texto: "   " }), ["VISA", "Sueldo", "Farmacia"]);
});

test("buscarMovimientos — ignora mayúsculas y tildes", (t) => {
  t.deepEqual(buscar({ texto: "credito" }), ["VISA"]);
  t.deepEqual(buscar({ texto: "SUÉLDO" }), ["Sueldo"]);
});

test("buscarMovimientos — busca en los campos opcionales", (t) => {
  t.deepEqual(buscar({ texto: "farmashop" }), ["Farmacia"]);
  t.deepEqual(buscar({ texto: "a-778" }), ["VISA"]);
});

test("buscarMovimientos — exige todas las palabras, en cualquier orden y campo", (t) => {
  t.deepEqual(buscar({ texto: "pago visa" }), ["VISA"]);
  t.deepEqual(buscar({ texto: "pago sueldo" }), []);
});

test("buscarMovimientos — filtra por tipo", (t) => {
  t.deepEqual(buscar({ tipo: "debito" }), ["VISA", "Farmacia"]);
});

test("buscarMovimientos — el rango de meses incluye ambos extremos", (t) => {
  t.deepEqual(buscar({ mesDesde: "2026-04" }), ["Sueldo", "Farmacia"]);
  t.deepEqual(buscar({ mesHasta: "2026-04" }), ["VISA", "Sueldo"]);
  t.deepEqual(buscar({ mesDesde: "2026-04", mesHasta: "2026-04" }), ["Sueldo"]);
});

test("buscarMovimientos — el rango de montos incluye los extremos con centavos", (t) => {
  t.deepEqual(buscar({ montoMin: 300.35, montoMax: 1250.4 }), ["VISA", "Farmacia"]);
  t.deepEqual(buscar({ montoMin: 300.36, montoMax: 1250.39 }), []);
});

test("buscarMovimientos — combina filtros", (t) => {
  t.deepEqual(buscar({ tipo: "debito", mesDesde: "2026-04", texto: "farma" }), [
    "Farmacia",
  ]);
});

// ─── ordenarMovimientos ───────────────────────────────────────────────────────
test("ordenarMovimientos — ordena por fecha y por monto", (t) => {
  const conceptos = (orden: Parameters<typeof ordenarMovimientos>[1]) =>
    ordenarMovimientos(historial, orden).map((m) => m.concepto);

  t.deepEqual(conceptos("recientes"), ["Farmacia", "Sueldo", "VISA"]);
  t.deepEqual(conceptos("antiguos"), ["VISA", "Sueldo", "Farmacia"]);
  t.deepEqual(conceptos("mayor-monto"), ["Sueldo", "VISA", "Farmacia"]);
  t.deepEqual(conceptos("menor-monto"), ["Farmacia", "VISA", "Sueldo"]);
});

test("ordenarMovimientos — no modifica el array original", (t) => {
  const copia = [...historial];
  ordenarMovimientos(historial, "recientes");
  t.deepEqual(historial, copia);
});
