"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BarraAvance } from "@/components/controles";
import { Boton, Cargando, EstadoError } from "@/components/ui";
import { api } from "@/lib/api";
import { PanelContexto, PanelEvaluacion } from "../_componentes/contexto";
import { Conversacion } from "../_componentes/conversacion";
import { PanelCronograma } from "../_componentes/cronograma";
import { Formalizar } from "../_componentes/formalizar";
import { BarraSecciones, EditorSeccion, type Vista } from "../_componentes/secciones";
import { descargarArchivo, ESTADOS_BORRADOR, progreso, type Borrador } from "../_componentes/tipos";

type PanelMovil = "secciones" | "documento" | "asistente";

/**
 * Espacio de formulación: barra de secciones (estructura dinámica de la plantilla), documento con la sección
 * activa y conversación persistente con el asistente, que redacta y ajusta el borrador. Todo se guarda.
 */
export default function EspacioFormulacion() {
  const { id } = useParams<{ id: string }>();
  const [vista, setVista] = useState<Vista | null>(null);
  const [entrada, setEntrada] = useState("");
  const [formalizando, setFormalizando] = useState(false);
  const [movil, setMovil] = useState<PanelMovil>("asistente");
  const borrador = useQuery({ queryKey: ["formulacion", id], queryFn: () => api<Borrador>(`/proyectos/asistente/borradores/${id}`) });

  const exportar = useMutation({
    mutationFn: (b: Borrador) =>
      descargarArchivo(`/proyectos/asistente/borradores/${b.id}/exportar-docx`, `${b.tituloTentativo.replace(/[\\/:*?"<>|]+/g, "").slice(0, 80) || "Propuesta"}.docx`),
    onError: (e) => toast.error(e.message),
  });

  if (borrador.isPending) return <Cargando texto="Abriendo la formulación…" />;
  if (borrador.isError) return <EstadoError mensaje={borrador.error.message} onReintentar={() => borrador.refetch()} />;

  const b = borrador.data;
  const primera = b.secciones[0]?.codigoSeccion;
  const activa: Vista | null = vista && (vista.tipo !== "seccion" || b.secciones.some((s) => s.codigoSeccion === vista.codigo))
    ? vista
    : primera ? { tipo: "seccion", codigo: primera } : { tipo: "contexto" };
  const seccion = activa?.tipo === "seccion" ? b.secciones.find((s) => s.codigoSeccion === activa.codigo) ?? null : null;

  const irA = (v: Vista) => {
    setVista(v);
    setMovil("documento");
  };
  const pedirAlAsistente = (texto: string) => {
    setEntrada(texto);
    setMovil("asistente");
    setTimeout(() => document.getElementById("mensaje-asistente")?.focus(), 50);
  };

  const panelCentral = !activa ? null
    : activa.tipo === "seccion" && seccion ? (
      <EditorSeccion key={seccion.codigoSeccion} borrador={b} seccion={seccion} onPedirAlAsistente={pedirAlAsistente}
        onSeccionEliminada={() => setVista(null)} />
    ) : activa.tipo === "cronograma" ? <PanelCronograma borrador={b} />
      : activa.tipo === "evaluar" ? <PanelEvaluacion borrador={b} onPedirAlAsistente={pedirAlAsistente} />
        : <PanelContexto key={b.actualizadoEn ?? ""} borrador={b} />;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 border-b border-outline-variant pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <nav aria-label="Ruta" className="flex items-center gap-2 text-xs text-on-surface-variant">
            <Link href="/proyectos" className="hover:underline">Proyectos</Link>
            <span aria-hidden>/</span>
            <Link href="/proyectos/asistente" className="hover:underline">Asistente de formulación</Link>
          </nav>
          <h1 className="truncate text-2xl font-bold tracking-tight text-on-surface">{b.tituloTentativo}</h1>
          <p className="text-xs text-on-surface-variant">
            {ESTADOS_BORRADOR[b.estadoAvance] ?? b.estadoAvance}
            {b.nombrePrograma ? ` · ${b.nombrePrograma}` : ""}
            {b.convocatoriaNombre ? ` · ${b.convocatoriaNombre}` : ""}
            {b.plantilla ? ` · Plantilla: ${b.plantilla}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40" title="Secciones con contenido"><BarraAvance valor={progreso(b.secciones)} /></div>
          <Boton variante="secundario" disabled={exportar.isPending} onClick={() => exportar.mutate(b)}>
            {exportar.isPending ? "Generando…" : "Descargar .docx"}
          </Boton>
          {b.proyectoId ? (
            <Link href={`/proyectos/${b.proyectoId}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">
              Ver proyecto {b.codigoProyecto}
            </Link>
          ) : (
            <Boton onClick={() => setFormalizando(true)}>Formalizar propuesta</Boton>
          )}
        </div>
      </header>

      <div role="tablist" aria-label="Paneles" className="flex gap-1 lg:hidden">
        {(["secciones", "documento", "asistente"] as const).map((p) => (
          <button key={p} type="button" role="tab" aria-selected={movil === p} onClick={() => setMovil(p)}
            className={`min-h-11 flex-1 rounded-lg text-sm font-semibold ${movil === p ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface"}`}>
            {p === "secciones" ? "Secciones" : p === "documento" ? "Documento" : "Asistente"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:h-[calc(100dvh-14rem)] lg:min-h-[36rem] lg:grid-cols-[16rem_minmax(0,1fr)_25rem]">
        <div className={`${movil === "secciones" ? "flex" : "hidden"} h-[70dvh] min-h-0 flex-col lg:flex lg:h-auto`}>
          {activa && <BarraSecciones borrador={b} vista={activa} onVista={irA} />}
        </div>
        <div className={`${movil === "documento" ? "flex" : "hidden"} h-[75dvh] min-h-0 flex-col lg:flex lg:h-auto`}>{panelCentral}</div>
        <div className={`${movil === "asistente" ? "flex" : "hidden"} h-[75dvh] min-h-0 flex-col lg:flex lg:h-auto`}>
          <Conversacion borrador={b} seccionActiva={seccion?.codigoSeccion ?? null} entrada={entrada} onEntrada={setEntrada}
            onIrASeccion={(codigo) => irA({ tipo: "seccion", codigo })} />
        </div>
      </div>

      {formalizando && <Formalizar borrador={b} onCerrar={() => setFormalizando(false)} />}
    </div>
  );
}
