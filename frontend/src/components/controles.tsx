"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { Pagina } from "@/lib/consultas";
import { reglasContrasena } from "@/lib/esquemas";
import { cantidadEnPalabras, formatearCantidad, normalizarCantidad } from "@/lib/formato";
import { claseEntrada } from "./ui";

export type OpcionAutocompletar = { id: number; etiqueta: string; detalle?: string };

function useDebounce(valor: string, ms = 300) {
  const [demorado, setDemorado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDemorado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return demorado;
}

/** Campo de búsqueda con sugerencias (combobox accesible). */
export function Autocompletar({
  id,
  valor,
  etiquetaInicial,
  onCambio,
  buscar,
  claveConsulta,
  placeholder,
  invalido,
  "aria-describedby": ariaDescribedby,
  accionExtra,
}: {
  id: string;
  valor: string;
  etiquetaInicial?: string;
  onCambio: (id: string, etiqueta: string) => void;
  buscar: (texto: string) => Promise<OpcionAutocompletar[]>;
  claveConsulta: string;
  placeholder?: string;
  invalido?: boolean;
  "aria-describedby"?: string;
  accionExtra?: ReactNode;
}) {
  const [texto, setTexto] = useState(etiquetaInicial ?? "");
  const [abierto, setAbierto] = useState(false);
  const [opcionActiva, setOpcionActiva] = useState(-1);
  const demorado = useDebounce(texto);
  const listaId = useId();
  const sugerencias = useQuery({
    queryKey: [claveConsulta, demorado],
    queryFn: () => buscar(demorado),
    enabled: abierto && texto === demorado && demorado.trim().length >= 2,
  });
  const opciones = sugerencias.data ?? [];
  const mostrarLista = abierto && texto === demorado && demorado.trim().length >= 2;

  const seleccionar = (opcion: OpcionAutocompletar) => {
    setTexto(opcion.etiqueta);
    setAbierto(false);
    setOpcionActiva(-1);
    onCambio(String(opcion.id), opcion.etiqueta);
  };

  const manejarTecla = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === "Escape") {
      setAbierto(false);
      setOpcionActiva(-1);
      return;
    }

    if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
      evento.preventDefault();
      setAbierto(true);
      if (opciones.length === 0) return;
      setOpcionActiva((actual) => {
        if (evento.key === "ArrowDown") return actual < opciones.length - 1 ? actual + 1 : 0;
        return actual > 0 ? actual - 1 : opciones.length - 1;
      });
      return;
    }

    if (evento.key === "Enter" && mostrarLista && opcionActiva >= 0 && opciones[opcionActiva]) {
      evento.preventDefault();
      seleccionar(opciones[opcionActiva]);
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={mostrarLista}
        aria-controls={mostrarLista ? listaId : undefined}
        aria-activedescendant={mostrarLista && opcionActiva >= 0 ? `${listaId}-opcion-${opcionActiva}` : undefined}
        aria-autocomplete="list"
        aria-invalid={invalido}
        aria-describedby={ariaDescribedby}
        aria-haspopup="listbox"
        autoComplete="off"
        className={claseEntrada}
        placeholder={placeholder ?? "Escriba al menos 2 letras"}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setAbierto(true);
          setOpcionActiva(-1);
          if (valor) onCambio("", "");
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={manejarTecla}
        onBlur={(evento) => {
          const contenedor = evento.currentTarget.parentElement;
          if (evento.relatedTarget instanceof Node && contenedor?.contains(evento.relatedTarget)) return;
          setTimeout(() => setAbierto(false), 150);
        }}
      />
      {mostrarLista && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg">
          <ul id={listaId} role="listbox" aria-label="Sugerencias" aria-busy={sugerencias.isPending} className="max-h-60 overflow-auto p-1">
            {opciones.map((opcion, indice) => (
              <li
                key={opcion.id}
                id={`${listaId}-opcion-${indice}`}
                role="option"
                aria-selected={opcionActiva === indice}
                className={`cursor-pointer rounded-lg px-3 py-2.5 text-sm ${opcionActiva === indice ? "bg-primary-fixed/40" : "hover:bg-surface-container-low"}`}
                onMouseEnter={() => setOpcionActiva(indice)}
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => seleccionar(opcion)}
              >
                <span className="font-medium text-on-surface">{opcion.etiqueta}</span>
                {opcion.detalle && <span className="ml-2 text-xs text-on-surface-variant">{opcion.detalle}</span>}
              </li>
            ))}
          </ul>
          {sugerencias.isPending && <p role="status" className="px-3 py-2 text-sm text-on-surface-variant">Buscando…</p>}
          {sugerencias.isError && (
            <div className="border-t border-outline-variant/50 px-3 py-2">
              <p role="alert" className="text-sm text-error">No se pudo completar la búsqueda.</p>
              <button
                type="button"
                className="mt-1 min-h-11 text-sm font-semibold text-primary underline"
                onClick={() => void sugerencias.refetch()}
                onKeyDown={(evento) => {
                  if (evento.key === "Escape") setAbierto(false);
                }}
              >
                Intentar de nuevo
              </button>
            </div>
          )}
          {sugerencias.isSuccess && opciones.length === 0 && (
            <p role="status" className="px-3 py-2 text-sm text-on-surface-variant">No encontramos coincidencias. Revisa el nombre o intenta con otro término.</p>
          )}
          {accionExtra && <div className="border-t border-outline-variant/50 px-3 py-2.5 text-sm">{accionExtra}</div>}
        </div>
      )}
    </div>
  );
}

type AliadoItem = { id: number; nombre: string; nit: string | null; pais: string | null };

export const buscarAliados = async (texto: string): Promise<OpcionAutocompletar[]> => {
  const pagina = await api<Pagina<AliadoItem>>(`/aliados?busqueda=${encodeURIComponent(texto)}`);
  return pagina.items.map((a) => ({ id: a.id, etiqueta: a.nombre, detalle: a.nit ?? a.pais ?? undefined }));
};

type UsuarioBusqueda = { id: number; nombre: string; email: string; programas: string | null };

/** Muestra el programa vigente de cada usuario para verificar que corresponda al mismo programa al asignarlo. */
export const buscarUsuarios = async (texto: string): Promise<OpcionAutocompletar[]> => {
  const usuarios = await api<UsuarioBusqueda[]>(`/usuarios/buscar?texto=${encodeURIComponent(texto)}`);
  return usuarios.map((u) => ({ id: u.id, etiqueta: u.nombre, detalle: `${u.programas ?? "Sin programa"} · ${u.email}` }));
};

/**
 * Igual que buscarUsuarios, pero marca quién pertenece al programa indicado y lo ubica primero.
 * Sirve para agregar integrantes a un proyecto o a un programa.
 */
export const buscarUsuariosDelPrograma =
  (programa: string | null | undefined) =>
  async (texto: string): Promise<OpcionAutocompletar[]> => {
    const usuarios = await api<UsuarioBusqueda[]>(`/usuarios/buscar?texto=${encodeURIComponent(texto)}`);
    const pertenece = (u: UsuarioBusqueda) =>
      !!programa && (u.programas ?? "").split(", ").some((p) => p === programa);
    return [...usuarios]
      .sort((a, b) => Number(pertenece(b)) - Number(pertenece(a)))
      .map((u) => ({
        id: u.id,
        etiqueta: u.nombre,
        detalle: `${pertenece(u) ? "✓ " : programa ? "⚠ " : ""}${u.programas ?? "Sin programa"} · ${u.email}`,
      }));
  };

/**
 * Campo de cantidad (presupuestos, montos, tasas): pone los puntos de miles mientras se escribe
 * y entrega el valor sin formato ("40000000", "4200.5"). Con `enPalabras` muestra "≈ 40 millones" debajo.
 */
export function EntradaCantidad({
  id,
  valor,
  onCambio,
  decimales = 2,
  enPalabras = false,
  invalido,
  placeholder,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: {
  id: string;
  valor: string;
  onCambio: (valor: string) => void;
  decimales?: number;
  enPalabras?: boolean;
  invalido?: boolean;
  placeholder?: string;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}) {
  const palabras = enPalabras && valor !== "" ? cantidadEnPalabras(Number(valor)) : "";
  return (
    <>
      <input
        id={id}
        type="text"
        inputMode={decimales > 0 ? "decimal" : "numeric"}
        autoComplete="off"
        className={claseEntrada}
        placeholder={placeholder}
        aria-invalid={invalido}
        aria-describedby={ariaDescribedby}
        aria-required={ariaRequired}
        value={formatearCantidad(valor)}
        onChange={(e) => onCambio(normalizarCantidad(e.target.value, decimales))}
      />
      {palabras && <span className="text-xs text-on-surface-variant">≈ {palabras}</span>}
    </>
  );
}

/** Pestañas accesibles. */
export function Pestanas<T extends string>({
  pestanas,
  activa,
  idBase,
  etiquetaLista = "Secciones",
  onCambio,
}: {
  pestanas: { id: T; etiqueta: string }[];
  activa: T;
  idBase: string;
  etiquetaLista?: string;
  onCambio: (id: T) => void;
}) {
  return (
    <div role="tablist" aria-label={etiquetaLista} className="mb-5 flex gap-1 overflow-x-auto border-b border-outline-variant/60">
      {pestanas.map((p, indice) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          id={`${idBase}-tab-${p.id}`}
          aria-controls={`${idBase}-panel-${p.id}`}
          tabIndex={p.id === activa ? 0 : -1}
          aria-selected={p.id === activa}
          onClick={() => onCambio(p.id)}
          onKeyDown={(evento) => {
            const teclas = ["ArrowRight", "ArrowLeft", "Home", "End"];
            if (!teclas.includes(evento.key)) return;
            evento.preventDefault();
            const siguiente = evento.key === "Home"
              ? 0
              : evento.key === "End"
                ? pestanas.length - 1
                : (indice + (evento.key === "ArrowRight" ? 1 : -1) + pestanas.length) % pestanas.length;
            const boton = evento.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[siguiente];
            boton?.focus();
            const pestana = pestanas[siguiente];
            if (pestana) onCambio(pestana.id);
          }}
          className={`min-h-11 shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${p.id === activa ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`}
        >
          {p.etiqueta}
        </button>
      ))}
    </div>
  );
}

const coloresEstado: Record<string, string> = {
  "En elaboración": "bg-surface-container text-on-surface-variant",
  "En revisión": "bg-warning-container text-on-warning-container",
  Devuelto: "bg-warning-container text-on-warning-container",
  Presentado: "bg-info-container text-on-info-container",
  Aprobado: "bg-success-container text-on-success-container",
  "En ejecución": "bg-success-container text-on-success-container",
  Finalizado: "bg-info-container text-on-info-container",
  "No aprobado": "bg-error-container text-on-error-container",
  Suspendido: "bg-surface-container-high text-on-surface-variant",
};

/** Etiqueta de color del estado del proyecto (HU-13 CA-1). */
export function InsigniaEstado({ estado }: { estado: string }) {
  return (
    <span className={`inline-flex min-h-7 items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${coloresEstado[estado] ?? "bg-surface-container text-on-surface-variant"}`}>
      {estado}
    </span>
  );
}

/** Barra de % de avance (HU-13 CA-1). */
export function BarraAvance({ valor }: { valor: number | null }) {
  const pct = Math.max(0, Math.min(100, valor ?? 0));
  return (
    <div className="flex min-w-24 items-center gap-2" role="progressbar" aria-label="Avance del proyecto" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct}% completado`}>
      <div aria-hidden="true" className="h-2.5 min-w-12 flex-1 overflow-hidden rounded-full bg-surface-container">
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-medium tabular-nums text-on-surface-variant">{pct}%</span>
    </div>
  );
}

/** Reglas de la política de contraseña evaluadas en tiempo real. */
export function ReglasContrasena({ valor, id }: { valor: string; id?: string }) {
  return (
    <ul id={id} className="flex flex-col gap-1 text-xs">
      {reglasContrasena.map((regla) => {
        const cumple = regla.cumple(valor);
        return (
          <li key={regla.mensaje} className={`flex items-center gap-2 ${cumple ? "text-success" : "text-on-surface-variant"}`}>
            {cumple ? "✓" : "○"} {regla.mensaje}
          </li>
        );
      })}
    </ul>
  );
}

/** Mensaje de error general del formulario. */
export function ErrorFormulario({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2 text-sm text-on-error-container">
      {mensaje}
    </p>
  );
}
