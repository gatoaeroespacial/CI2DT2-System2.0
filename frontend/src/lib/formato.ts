import { format } from "date-fns";
import { es } from "date-fns/locale";

const pesos = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

/** "$40.000.000 COP" (HU-08 CA-2). */
export function formatoCop(valor: number | null | undefined): string {
  return valor === null || valor === undefined ? "—" : `$${pesos.format(valor)} COP`;
}

export function formatoMonto(valor: number | null | undefined, moneda: string | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return moneda === "COP" ? formatoCop(valor) : `${numero.format(valor)} ${moneda ?? ""}`.trim();
}

/** Fecha corta en español, p. ej. "07/10/2026". Acepta "2026-10-07" o ISO completo. */
export function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return "—";
  const fecha = new Date(valor.length === 10 ? `${valor}T00:00:00` : valor);
  return format(fecha, "dd/MM/yyyy", { locale: es });
}

/** Fecha corta de un instante guardado en UTC (subidas, capturas), mostrada en la hora local. */
export function fechaCortaUtc(valor: string | null | undefined): string {
  if (!valor) return "—";
  return format(new Date(valor.endsWith("Z") || valor.includes("+") ? valor : `${valor}Z`), "dd/MM/yyyy", { locale: es });
}

/** Fecha y hora en español, p. ej. "07/10/2026 14:30". */
export function fechaHora(valor: string | null | undefined): string {
  if (!valor) return "—";
  return format(new Date(valor.endsWith("Z") || valor.includes("+") ? valor : `${valor}Z`), "dd/MM/yyyy HH:mm", { locale: es });
}

/** Valor para un input type="date" a partir de una fecha ISO de la API. */
export const aFechaInput = (valor: string | null | undefined) => (valor ? valor.slice(0, 10) : "");

export const hoyIso = () => format(new Date(), "yyyy-MM-dd");

/**
 * Normaliza lo que se escribe en un campo de cantidad: solo dígitos y una coma decimal (es-CO).
 * Devuelve el valor sin formato con punto decimal, p. ej. "1.234.567,5" → "1234567.5".
 */
export function normalizarCantidad(texto: string, decimales = 2): string {
  const limpio = texto.replace(/[^\d,]/g, "");
  const coma = limpio.indexOf(",");
  let entero = (coma === -1 ? limpio : limpio.slice(0, coma)).replace(/^0+(?=\d)/, "");
  if (coma === -1 || decimales === 0) return entero;
  const fraccion = limpio.slice(coma + 1).replace(/,/g, "").slice(0, decimales);
  if (entero === "") entero = "0";
  return `${entero}.${fraccion}`;
}

/** Muestra un valor sin formato con separador de miles: "1234567.5" → "1.234.567,5". */
export function formatearCantidad(crudo: string | number | null | undefined): string {
  if (crudo === null || crudo === undefined || crudo === "") return "";
  const texto = String(crudo);
  const [entero, fraccion] = texto.split(".");
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return fraccion === undefined ? conMiles : `${conMiles},${fraccion}`;
}

/** Lectura aproximada para no contar ceros: 40000000 → "40 millones", 2500000000 → "2.500 millones". */
export function cantidadEnPalabras(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || Number.isNaN(valor) || valor < 1_000) return "";
  if (valor < 1_000_000) return `${numero.format(Math.round((valor / 1_000) * 10) / 10)} mil`;
  const millones = Math.round((valor / 1_000_000) * 100) / 100;
  return `${numero.format(millones)} ${millones === 1 ? "millón" : "millones"}`;
}
