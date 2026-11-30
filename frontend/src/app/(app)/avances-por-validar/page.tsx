"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio } from "@/components/ui";
import { BarraAvance } from "@/components/controles";
import { api } from "@/lib/api";
import { fechaCortaUtc } from "@/lib/formato";
import { Validar } from "../proyectos/[id]/avances";

type Pendiente = {
  id: number;
  proyectoId: number;
  codigo: string | null;
  proyecto: string;
  programa: string;
  titulo: string;
  autor: string;
  porcentajeAvance: number | null;
  fechaCaptura: string | null;
  estadoValidacion: string | null;
  rolValidador: string;
};

/** HU-20: bandeja "Avances por validar" con contador, filtrable por proyecto y periodo. */
export default function AvancesPorValidar() {
  const queryClient = useQueryClient();
  const [proyectoId, setProyectoId] = useState("");
  const [periodo, setPeriodo] = useState("");
  const parametros = new URLSearchParams();
  if (proyectoId) parametros.set("proyectoId", proyectoId);
  if (periodo) parametros.set("periodo", periodo);
  const bandeja = useQuery({
    queryKey: ["avances-pendientes", proyectoId, periodo],
    queryFn: () => api<{ total: number; items: Pendiente[] }>(`/avances/pendientes?${parametros}`),
  });
  // Opciones de proyecto a partir de la bandeja sin filtrar.
  const todos = useQuery({ queryKey: ["avances-pendientes", "", ""], queryFn: () => api<{ total: number; items: Pendiente[] }>("/avances/pendientes") });
  const proyectos = [...new Map((todos.data?.items ?? []).map((p) => [p.proyectoId, `${p.codigo ?? ""} ${p.proyecto}`])).entries()];

  return (
    <>
      <Encabezado titulo="Avances por validar" descripcion="Revisa los informes de avance pendientes y registra si se validan o necesitan correcciones." />
      <section aria-label="Filtros de avances" className="mb-5 grid gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:grid-cols-2 sm:p-5">
        <div>
          <label htmlFor="filtro-proyecto-avances" className="mb-1.5 block text-sm font-semibold text-on-surface">Filtrar por proyecto</label>
          <select id="filtro-proyecto-avances" className={claseEntrada} value={proyectoId} onChange={(e) => setProyectoId(e.target.value)}>
            <option value="">Todos los proyectos</option>
            {proyectos.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-periodo-avances" className="mb-1.5 block text-sm font-semibold text-on-surface">Filtrar por mes</label>
          <input id="filtro-periodo-avances" type="month" className={claseEntrada} value={periodo} onChange={(e) => setPeriodo(e.target.value)} />
        </div>
      </section>
      {bandeja.data && <p role="status" className="mb-3 text-sm font-medium text-on-surface-variant">{bandeja.data.total} avances pendientes</p>}
      {bandeja.isPending ? (
        <Cargando />
      ) : bandeja.isError ? (
        <EstadoError mensaje={bandeja.error.message} onReintentar={() => bandeja.refetch()} />
      ) : bandeja.data.items.length === 0 ? (
        <EstadoVacio titulo="No tiene avances pendientes de validar" descripcion="Cuando llegue un informe para revisar, aparecerá aquí." />
      ) : (
        <ul className="flex flex-col gap-3">
          {bandeja.data.items.map((a) => (
            <li key={a.id} className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-on-surface">{a.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                    <Link href={`/proyectos/${a.proyectoId}`} className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{a.codigo ?? "Proyecto"} · {a.proyecto}</Link>
                    {` · ${a.programa} · ${a.autor} · ${fechaCortaUtc(a.fechaCaptura)}`}
                    {a.estadoValidacion === "Validado" ? " · Validado por el IP" : ""}
                  </p>
                </div>
                <BarraAvance valor={a.porcentajeAvance} />
              </div>
              <p className="mt-1 text-sm text-on-surface-variant">Tu rol de revisión: {a.rolValidador}</p>
              <Validar avance={a} onTerminar={() => queryClient.invalidateQueries({ queryKey: ["avances-pendientes"] })} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
