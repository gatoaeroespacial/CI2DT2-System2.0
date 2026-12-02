import { describe, expect, it } from "vitest";
import { cantidadEnPalabras, formatearCantidad, normalizarCantidad } from "./formato";

describe("cantidades con separador de miles", () => {
  it("normaliza lo escrito a un valor sin formato", () => {
    expect(normalizarCantidad("40.000.000")).toBe("40000000");
    expect(normalizarCantidad("1.234,56")).toBe("1234.56");
    expect(normalizarCantidad("1234,567")).toBe("1234.56");
    expect(normalizarCantidad("00012")).toBe("12");
    expect(normalizarCantidad(",5")).toBe("0.5");
    expect(normalizarCantidad("12,", 0)).toBe("12");
    expect(normalizarCantidad("abc")).toBe("");
  });

  it("muestra los puntos de miles y la coma decimal", () => {
    expect(formatearCantidad("40000000")).toBe("40.000.000");
    expect(formatearCantidad("1234.5")).toBe("1.234,5");
    expect(formatearCantidad("1234.")).toBe("1.234,");
    expect(formatearCantidad(4200.75)).toBe("4.200,75");
    expect(formatearCantidad("")).toBe("");
  });

  it("el formato y la normalización son inversos", () => {
    for (const v of ["0", "999", "1000", "1234567.89", "50000000"]) expect(normalizarCantidad(formatearCantidad(v))).toBe(v);
  });

  it("lee la cantidad en palabras", () => {
    expect(cantidadEnPalabras(40_000_000)).toBe("40 millones");
    expect(cantidadEnPalabras(1_000_000)).toBe("1 millón");
    expect(cantidadEnPalabras(2_500_000_000)).toBe("2.500 millones");
    expect(cantidadEnPalabras(850_000)).toBe("850 mil");
    expect(cantidadEnPalabras(500)).toBe("");
  });
});
