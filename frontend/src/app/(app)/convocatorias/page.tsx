"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Autocompletar, buscarAliados } from "@/components/controles";
import { Boton, Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio, Tabla, type Columna } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { useCatalogos, type Pagina } from "@/lib/consultas";
import { fechaCorta, formatoMonto } from "@/lib/formato";
import { ROLES, tieneAlgunRol } from "@/lib/roles";
import type { Convocatoria } from "./formulario-convocatoria";

const coloresEstado: Record<string, string> = {
  Abierta: "bg-success-container text-on-success-container",
  Próxima: "bg-info-container text-on-info-container",
  Cerrada: "bg-surface-container text-on-surface-variant",
};

/** HU-15: catálogo de convocatorias con estado calculado por fechas y filtros. */
export default function Convocatorias() {
  const catalogos = useCatalogos();
  const roles = useAuth((s) => s.usuario?.roles ?? []);
  const gestiona = tieneAlgunRol(roles, [ROLES.Administrador, ROLES.Director, ROLES.Coordinador]);
  const [filtros, setFiltros] = useState({ tipo: "", entidad: "", estado: "", busqueda: "", pagina: 1 });
  const [texto, setTexto] = useState("");
  const [claveEntidad, setClaveEntidad] = useState(0);
  const cambiar = (cambios: Partial<typeof filtros>) => setFiltros((f) => ({ ...f, pagina: 1, ...cambios }));

  const parametros = new URLSearchParams({ pagina: String(filtros.pagina) });
  if (filtros.tipo) parametros.set("tipoConvocatoriaId", filtros.tipo);
  if (filtros.entidad) parametros.set("entidadConvocanteId", filtros.entidad);
  if (filtros.estado) parametros.set("estado", filtros.estado);
  if (filtros.busqueda) parametros.set("busqueda", filtros.busqueda);
  const consulta = useQuery({
    queryKey: ["convocatorias", filtros],
    queryFn: () => api<Pagina<Convocatoria>>(`/convocatorias?${parametros}`),
    placeholderData: keepPreviousData,
  });

  const columnas: Columna<Convocatoria>[] = [
    {
      titulo: "Convocatoria",
      celda: (c) => (
        <Link href={`/convocatorias/${c.id}`} className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {c.nombre}{c.numero ? ` (${c.numero})` : ""}
        </Link>
      ),
    },
    { titulo: "Tipo", visibleEnMovil: false, celda: (c) => c.tipoConvocatoria },
    { titulo: "Entidad", celda: (c) => c.entidadConvocante ?? "—" },
    { titulo: "Apertura", className: "whitespace-nowrap", visibleEnMovil: false, celda: (c) => fechaCorta(c.fechaApertura) },
    { titulo: "Cierre", className: "whitespace-nowrap", celda: (c) => fechaCorta(c.fechaCierre) },
    { titulo: "Monto máximo", celda: (c) => formatoMonto(c.montoMaximo, c.moneda) },
    { titulo: "Estado", celda: (c) => <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${coloresEstado[c.estado] ?? "bg-surface-container text-on-surface-variant"}`}>{c.estado}</span> },
  ];

  const datos = consulta.data;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.tamanoPagina)) : 1;
  const filtrosActivos = [filtros.tipo, filtros.entidad, filtros.estado, filtros.busqueda].filter(Boolean).length;

  return (
    <>
      <Encabezado titulo="Convocatorias" descripcion="Consulta oportunidades de financiación, revisa sus fechas y encuentra las convocatorias que pueden interesar a tu proyecto.">
        {gestiona && (
          <Link href="/convocatorias/nueva" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container">
            Nueva convocatoria
          </Link>
        )}
      </Encabezado>
      <section aria-label="Búsqueda y filtros de convocatorias" className="mb-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Encuentra una convocatoria</h2>
          {filtrosActivos > 0 && <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">{filtrosActivos} {filtrosActivos === 1 ? "filtro activo" : "filtros activos"}</span>}
        </div>
        <form role="search" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => { e.preventDefault(); cambiar({ busqueda: texto.trim() }); }}>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="buscar-convocatoria" className="mb-1.5 block text-sm font-semibold text-on-surface">Buscar por nombre o número</label>
            <input id="buscar-convocatoria" placeholder="Ej. nombre o número de convocatoria" className={claseEntrada}
              value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Boton type="submit" variante="secundario" className="w-full">Buscar</Boton>
          </div>
          <div>
            <label htmlFor="filtro-tipo-convocatoria" className="mb-1.5 block text-sm font-semibold text-on-surface">Tipo de convocatoria</label>
            <select id="filtro-tipo-convocatoria" className={claseEntrada} value={filtros.tipo} onChange={(e) => cambiar({ tipo: e.target.value })}>
              <option value="">Todos los tipos</option>
              {catalogos.data?.tiposConvocatoria.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="filtro-entidad" className="mb-1.5 block text-sm font-semibold text-on-surface">Entidad convocante</label>
            <Autocompletar key={claveEntidad} id="filtro-entidad" valor={filtros.entidad} placeholder="Nombre o NIT"
              buscar={buscarAliados} claveConsulta="buscar-aliados" onCambio={(v) => cambiar({ entidad: v })} />
          </div>
          <div>
            <label htmlFor="filtro-estado" className="mb-1.5 block text-sm font-semibold text-on-surface">Estado</label>
            <select id="filtro-estado" className={claseEntrada} value={filtros.estado} onChange={(e) => cambiar({ estado: e.target.value })}>
              <option value="">Todos los estados</option>
              <option value="Abierta">Abierta</option>
              <option value="Próxima">Próxima</option>
              <option value="Cerrada">Cerrada</option>
            </select>
          </div>
          <div className="flex items-end">
            <Boton variante="secundario" className="w-full" onClick={() => { setFiltros({ tipo: "", entidad: "", estado: "", busqueda: "", pagina: 1 }); setTexto(""); setClaveEntidad((c) => c + 1); }}>
              Limpiar filtros
            </Boton>
          </div>
        </form>
      </section>
      {consulta.isPending ? (
        <Cargando />
      ) : consulta.isError ? (
        <EstadoError mensaje={consulta.error.message} onReintentar={() => consulta.refetch()} />
      ) : datos!.items.length === 0 ? (
        <EstadoVacio titulo="No hay convocatorias para mostrar" descripcion={filtrosActivos ? "Prueba con otros criterios o limpia los filtros para consultar todas las convocatorias." : "Cuando se registren oportunidades, aparecerán aquí."} />
      ) : (
        <>
          <p role="status" className="mb-3 text-sm font-medium text-on-surface-variant">{datos!.total} {datos!.total === 1 ? "convocatoria encontrada" : "convocatorias encontradas"}</p>
          <Tabla columnas={columnas} filas={datos!.items} clave={(c) => c.id} />
          <nav aria-label="Paginación" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <span>{datos!.total} convocatoria(s) · Página {datos!.paginaActual} de {totalPaginas}</span>
            <div className="flex gap-2">
              <Boton variante="secundario" disabled={filtros.pagina <= 1} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina - 1 }))}>Anterior</Boton>
              <Boton variante="secundario" disabled={filtros.pagina >= totalPaginas} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina + 1 }))}>Siguiente</Boton>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
