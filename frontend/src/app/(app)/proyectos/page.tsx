"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Autocompletar, BarraAvance, buscarUsuarios, InsigniaEstado } from "@/components/controles";
import { Boton, Cargando, claseEntrada, Encabezado, EstadoError, Tabla, type Columna } from "@/components/ui";
import { api } from "@/lib/api";
import { useCatalogos, type Pagina } from "@/lib/consultas";
import { fechaCorta } from "@/lib/formato";

type ProyectoListado = {
  id: number;
  codigo: string | null;
  titulo: string;
  programa: string;
  investigadorPrincipal: string;
  estado: string;
  tipoProyecto: string;
  porcentajeAvance: number | null;
  fechaFin: string | null;
  proximoHitoFecha: string | null;
  proximoHitoTitulo: string | null;
};

type Filtros = {
  programaId: string;
  estadoId: string;
  tipoProyectoId: string;
  anio: string;
  investigadorPrincipalId: string;
  busqueda: string;
  orden: string;
  desc: boolean;
  pagina: number;
};

const ORDENES = [
  { id: "", etiqueta: "Más recientes" },
  { id: "codigo", etiqueta: "Código" },
  { id: "titulo", etiqueta: "Título" },
  { id: "programa", etiqueta: "Programa" },
  { id: "ip", etiqueta: "Investigador principal" },
  { id: "estado", etiqueta: "Estado" },
  { id: "avance", etiqueta: "% avance" },
  { id: "fechaFin", etiqueta: "Fecha de fin" },
  { id: "proximoHito", etiqueta: "Próximo hito" },
];

const inicial: Filtros = {
  programaId: "", estadoId: "", tipoProyectoId: "", anio: "", investigadorPrincipalId: "", busqueda: "", orden: "", desc: false, pagina: 1,
};

/** HU-13: listado de proyectos según el alcance del rol, con filtros, búsqueda, orden y paginación. */
export default function Proyectos() {
  const catalogos = useCatalogos();
  const [filtros, setFiltros] = useState<Filtros>(inicial);
  const [busqueda, setBusqueda] = useState("");
  const [claveIp, setClaveIp] = useState(0);
  const cambiar = (cambios: Partial<Filtros>) => setFiltros((f) => ({ ...f, pagina: 1, ...cambios }));

  const parametros = new URLSearchParams();
  for (const [k, v] of Object.entries(filtros)) if (v !== "" && v !== false) parametros.set(k, String(v));

  const consulta = useQuery({
    queryKey: ["proyectos", filtros],
    queryFn: () => api<Pagina<ProyectoListado>>(`/proyectos?${parametros}`),
    placeholderData: keepPreviousData,
  });

  const columnas: Columna<ProyectoListado>[] = [
    { titulo: "Código", className: "whitespace-nowrap", visibleEnMovil: false, celda: (p) => p.codigo ?? "—" },
    {
      titulo: "Título",
      celda: (p) => (
        <Link href={`/proyectos/${p.id}`} className="font-medium text-primary hover:underline">
          {p.titulo}
        </Link>
      ),
    },
    { titulo: "Programa", celda: (p) => p.programa },
    { titulo: "IP", visibleEnMovil: false, celda: (p) => p.investigadorPrincipal },
    { titulo: "Estado", celda: (p) => <InsigniaEstado estado={p.estado} /> },
    { titulo: "Avance", celda: (p) => <BarraAvance valor={p.porcentajeAvance} /> },
    { titulo: "Fin", className: "whitespace-nowrap", visibleEnMovil: false, celda: (p) => fechaCorta(p.fechaFin) },
    {
      titulo: "Próximo hito",
      celda: (p) => (p.proximoHitoFecha ? `${fechaCorta(p.proximoHitoFecha)} · ${p.proximoHitoTitulo}` : "—"),
    },
  ];

  const selector = (campo: "programaId" | "estadoId" | "tipoProyectoId", id: string, etiqueta: string, opciones?: { id: number; nombre: string }[]) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">{etiqueta}</label>
      <select id={id} className={claseEntrada} value={filtros[campo]} onChange={(e) => cambiar({ [campo]: e.target.value })}>
        <option value="">Todos</option>
        {opciones?.map((o) => (
          <option key={o.id} value={o.id}>
            {o.nombre}
          </option>
        ))}
      </select>
    </div>
  );

  const datos = consulta.data;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.tamanoPagina)) : 1;
  const filtrosActivos = Object.entries(filtros).filter(([campo, valor]) => campo !== "pagina" && valor !== "" && valor !== false).length;
  const limpiarFiltros = () => {
    setFiltros(inicial);
    setBusqueda("");
    setClaveIp((c) => c + 1);
  };

  return (
    <>
      <Encabezado titulo="Proyectos" descripcion="Busca, filtra y consulta propuestas y proyectos del centro.">
        <Link
          href="/proyectos/asistente"
          className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary-fixed/30 px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-fixed/50"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 3.5h7l4 4v3M14 3.5v4h4M7 3.5v17h5" />
            <path d="M10 12h4M10 15.5h2" />
            <path d="m17.5 14 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
          </svg>
          Asistente de Formulación IA
        </Link>
        <Link href="/proyectos/nuevo" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container">
          Nueva propuesta
        </Link>
      </Encabezado>
      <section aria-label="Búsqueda y filtros de proyectos" className="mb-6 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Encuentra un proyecto</h2>
            {filtrosActivos > 0 && (
              <span className="rounded-full bg-primary-fixed px-2.5 py-1 text-xs font-medium text-on-primary-fixed">
                {filtrosActivos} {filtrosActivos === 1 ? "filtro activo" : "filtros activos"}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">Busca por título o código, o filtra la lista por sus características.</p>
        </div>
        <form
          role="search"
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            cambiar({ busqueda: busqueda.trim() });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="busqueda-proyectos" className="text-sm font-medium text-on-surface-variant">Búsqueda rápida</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="busqueda-proyectos" type="search" placeholder="Ej. título del proyecto o código"
                className={`${claseEntrada} sm:flex-1`} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              <Boton type="submit" className="sm:min-w-28">Buscar</Boton>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {selector("programaId", "filtro-programa", "Programa", catalogos.data?.programas)}
            {selector("estadoId", "filtro-estado", "Estado", catalogos.data?.estadosProyecto)}
          </div>
          <details className="rounded-lg border border-outline-variant/60 bg-surface-container-low/60 px-3 py-2.5">
            <summary className="cursor-pointer text-sm font-medium text-primary marker:text-primary">
              Más filtros y opciones de orden
            </summary>
            <div className="mt-4 grid gap-3 border-t border-outline-variant/50 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {selector("tipoProyectoId", "filtro-tipo", "Tipo de proyecto", catalogos.data?.tiposProyecto)}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="filtro-anio" className="text-sm font-medium text-on-surface-variant">Año</label>
                <input id="filtro-anio" type="number" placeholder="Todos los años" className={claseEntrada} value={filtros.anio}
                  onChange={(e) => cambiar({ anio: e.target.value })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="filtro-ip" className="text-sm font-medium text-on-surface-variant">Investigador principal</label>
                <Autocompletar key={claveIp} id="filtro-ip" valor={filtros.investigadorPrincipalId} placeholder="Buscar por nombre"
                  buscar={buscarUsuarios} claveConsulta="buscar-usuarios" onCambio={(v) => cambiar({ investigadorPrincipalId: v })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="filtro-orden" className="text-sm font-medium text-on-surface-variant">Ordenar por</label>
                <select id="filtro-orden" className={claseEntrada} value={filtros.orden} onChange={(e) => cambiar({ orden: e.target.value })}>
                  {ORDENES.map((o) => <option key={o.id} value={o.id}>{o.etiqueta}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="filtro-direccion" className="text-sm font-medium text-on-surface-variant">Dirección</label>
                <select id="filtro-direccion" className={claseEntrada} value={filtros.desc ? "1" : ""} onChange={(e) => cambiar({ desc: e.target.value === "1" })}>
                  <option value="">Ascendente</option>
                  <option value="1">Descendente</option>
                </select>
              </div>
              <div className="flex items-end sm:col-span-2 lg:col-span-4">
                <Boton variante="secundario" onClick={limpiarFiltros}>Restablecer búsqueda y filtros</Boton>
              </div>
            </div>
          </details>
        </form>
      </section>
      {consulta.isPending ? (
        <Cargando />
      ) : consulta.isError ? (
        <EstadoError mensaje={consulta.error.message} onReintentar={() => consulta.refetch()} />
      ) : datos!.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-12 text-center">
          <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">No encontramos proyectos</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-on-surface-variant">
            Prueba con otros términos o restablece los filtros para volver a ver todos los proyectos disponibles.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {filtrosActivos > 0 && <Boton variante="secundario" onClick={limpiarFiltros}>Restablecer filtros</Boton>}
            <Link href="/proyectos/nuevo" className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container">
              Crear una propuesta
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p role="status" aria-live="polite" className="mb-3 text-sm font-medium text-on-surface-variant">
            {datos!.total} {datos!.total === 1 ? "proyecto encontrado" : "proyectos encontrados"}
          </p>
          <Tabla columnas={columnas} filas={datos!.items} clave={(p) => p.id} />
          <nav aria-label="Paginación" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <span>
              {datos!.total} proyecto(s) · Página {datos!.paginaActual} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <Boton variante="secundario" disabled={filtros.pagina <= 1} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina - 1 }))}>
                Anterior
              </Boton>
              <Boton variante="secundario" disabled={filtros.pagina >= totalPaginas} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina + 1 }))}>
                Siguiente
              </Boton>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
