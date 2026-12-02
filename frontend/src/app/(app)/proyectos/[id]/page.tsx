"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { BarraAvance, InsigniaEstado, Pestanas } from "@/components/controles";
import { Boton, Cargando, Encabezado, EstadoError, EstadoVacio } from "@/components/ui";
import { api, json } from "@/lib/api";
import { aPeticionProyecto, type DatosProyecto } from "@/lib/esquemas";
import { aFechaInput, fechaCorta, fechaHora, formatoCop, formatoMonto } from "@/lib/formato";
import { FormularioProyecto } from "../formulario-proyecto";
import { Avances } from "./avances";
import { Documentos } from "./documentos";
import { Equipo } from "./equipo";
import { Financiacion } from "./financiacion";
import { PanelFlujo } from "./flujo";
import { Hitos } from "./hitos";
import { Postulaciones } from "./postulaciones";
import type { Ficha, ProyectoDetalle } from "./tipos";

type IdPestana = "general" | "equipo" | "financiacion" | "convocatorias" | "cronograma" | "avances" | "revisiones" | "documentos";

const PESTANAS: { id: IdPestana; etiqueta: string }[] = [
  { id: "general", etiqueta: "General" },
  { id: "equipo", etiqueta: "Equipo" },
  { id: "financiacion", etiqueta: "Financiación" },
  { id: "convocatorias", etiqueta: "Convocatorias" },
  { id: "cronograma", etiqueta: "Cronograma" },
  { id: "avances", etiqueta: "Avances" },
  { id: "revisiones", etiqueta: "Revisiones" },
  { id: "documentos", etiqueta: "Documentos" },
];

/** HU-13 CA-3: ficha del proyecto con pestañas; las acciones dependen de los permisos del usuario. */
export default function FichaProyecto() {
  const { id } = useParams<{ id: string }>();
  const [pestana, setPestana] = useState<IdPestana>("general");
  const ficha = useQuery({ queryKey: ["proyecto", id], queryFn: () => api<Ficha>(`/proyectos/${id}`) });

  if (ficha.isPending) return <Cargando />;
  if (ficha.isError) return <EstadoError mensaje={ficha.error.message} onReintentar={() => ficha.refetch()} />;

  const { proyecto, permisos, flujo } = ficha.data;
  const paneles: Record<IdPestana, ReactNode> = {
    general: <General proyecto={proyecto} puedeEditar={permisos.puedeEditar} />,
    equipo: <Equipo proyectoId={id} programa={proyecto.programa} permisos={permisos} />,
    financiacion: <Financiacion proyectoId={id} puedeEditar={permisos.puedeEditar} />,
    convocatorias: <Postulaciones proyectoId={proyecto.id} puedeGestionar={flujo.puedeGestionarPostulaciones} />,
    cronograma: <Hitos proyecto={proyecto} puedeGestionar={flujo.puedeGestionarHitos} />,
    avances: <Avances proyecto={proyecto} puedeRegistrar={flujo.puedeRegistrarAvances} />,
    revisiones: <Revisiones proyecto={proyecto} />,
    documentos: <Documentos proyectoId={Number(id)} permisos={permisos} />,
  };

  return (
    <>
      <Encabezado titulo={proyecto.titulo} descripcion="Consulta la información, el equipo, el avance y las acciones disponibles para este proyecto.">
        <Link href="/proyectos" className="inline-flex min-h-11 items-center rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          ← Volver a proyectos
        </Link>
      </Encabezado>
      <section className="relative mb-6 overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-secondary to-tertiary-fixed-dim" />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-surface-container px-2.5 py-1 font-mono text-xs font-medium text-on-surface-variant">
                {proyecto.codigo ?? "Sin código"}
              </span>
              <InsigniaEstado estado={proyecto.estado} />
            </div>
            <div>
              <p className="text-sm font-medium text-on-surface">{proyecto.programa}</p>
              <p className="mt-1 text-sm text-on-surface-variant">Investigador principal: {proyecto.investigadorPrincipal}</p>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 lg:min-w-56">
            <span className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">Avance general</span>
            <BarraAvance valor={proyecto.porcentajeAvance} />
            <span className="text-xs text-on-surface-variant">Según los hitos completados del cronograma</span>
          </div>
        </div>
      </section>
      <PanelFlujo proyecto={proyecto} flujo={flujo} permisos={permisos} />
      <Pestanas
        pestanas={PESTANAS}
        activa={pestana}
        idBase="proyecto-apartados"
        etiquetaLista="Apartados del proyecto"
        onCambio={setPestana}
      />
      {PESTANAS.map((panel) => (
        <div
          key={panel.id}
          id={`proyecto-apartados-panel-${panel.id}`}
          role="tabpanel"
          aria-labelledby={`proyecto-apartados-tab-${panel.id}`}
          hidden={pestana !== panel.id}
          tabIndex={0}
        >
          {pestana === panel.id ? paneles[panel.id] : null}
        </div>
      ))}
    </>
  );
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-label-md text-label-md font-medium uppercase text-on-surface-variant">{etiqueta}</dt>
      <dd className="mt-1 text-sm text-on-surface">{children}</dd>
    </div>
  );
}

const aFormulario = (p: ProyectoDetalle): DatosProyecto => ({
  titulo: p.titulo,
  resumen: p.resumen ?? "",
  programaId: String(p.programaId),
  tipoProyectoId: String(p.tipoProyectoId),
  investigadorPrincipalId: String(p.investigadorPrincipalId),
  fechaInicio: aFechaInput(p.fechaInicio),
  fechaFin: aFechaInput(p.fechaFin),
  moneda: (p.moneda ?? "") as DatosProyecto["moneda"],
  presupuestoTotal: p.presupuestoTotal === null ? "" : String(p.presupuestoTotal),
  tasaCambio: p.tasaCambio === null ? "" : String(p.tasaCambio),
});

function General({ proyecto, puedeEditar }: { proyecto: ProyectoDetalle; puedeEditar: boolean }) {
  const queryClient = useQueryClient();
  const [editando, setEditando] = useState(false);

  if (editando)
    return (
      <FormularioProyecto
        inicial={aFormulario(proyecto)}
        creando={false}
        textoGuardar="Guardar cambios"
        onCancelar={() => setEditando(false)}
        onGuardar={async (datos) => {
          // Programa e investigador principal no se editan aquí (el IP cambia desde la pestaña Equipo).
          const { titulo, resumen, tipoProyectoId, fechaInicio, fechaFin, moneda, presupuestoTotal, tasaCambio } = aPeticionProyecto(datos);
          await api(`/proyectos/${proyecto.id}`,
            json("PUT", { titulo, resumen, tipoProyectoId, fechaInicio, fechaFin, moneda, presupuestoTotal, tasaCambio }));
          await queryClient.invalidateQueries({ queryKey: ["proyecto", String(proyecto.id)] });
          await queryClient.invalidateQueries({ queryKey: ["proyectos"] });
          toast.success("Cambios guardados");
          setEditando(false);
        }}
      />
    );

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
      <dl className="grid gap-4 md:grid-cols-3">
        <Dato etiqueta="Tipo de proyecto">{proyecto.tipoProyecto}</Dato>
        <Dato etiqueta="Fecha de inicio">{fechaCorta(proyecto.fechaInicio)}</Dato>
        <Dato etiqueta="Fecha de fin">{fechaCorta(proyecto.fechaFin)}</Dato>
        <Dato etiqueta="Presupuesto total">{formatoMonto(proyecto.presupuestoTotal, proyecto.moneda)}</Dato>
        {proyecto.moneda && proyecto.moneda !== "COP" && <Dato etiqueta="Tasa de cambio">{proyecto.tasaCambio ?? "—"}</Dato>}
        <Dato etiqueta="Presupuesto en pesos">{formatoCop(proyecto.presupuestoTotalCop)}</Dato>
      </dl>
      <Dato etiqueta="Resumen">
        <p className="whitespace-pre-line">{proyecto.resumen || "Sin resumen."}</p>
      </Dato>
      {puedeEditar && (
        <div>
          <Boton variante="secundario" onClick={() => setEditando(true)}>
            Editar propuesta
          </Boton>
        </div>
      )}
    </section>
  );
}

/** HU-11 CA-7: historial de revisiones como línea de tiempo cronológica. */
function Revisiones({ proyecto }: { proyecto: ProyectoDetalle }) {
  if (proyecto.revisiones.length === 0) return <EstadoVacio titulo="El proyecto no tiene revisiones registradas" />;
  const cronologico = [...proyecto.revisiones].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id);
  return (
    <ol className="relative flex flex-col gap-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 pl-10 shadow-sm sm:p-6 sm:pl-11" aria-label="Historial de revisiones">
      {cronologico.map((r) => (
        <li key={r.id} className="relative">
          <span className={`absolute -left-6 top-1.5 h-3 w-3 rounded-full ${r.decision === "Devuelve" || r.decision === "No aprobado" ? "bg-error" : "bg-primary"}`} aria-hidden />
          <p className="text-sm font-medium text-on-surface">
            {r.decision} · etapa {r.etapa} → {r.estadoNuevo}
          </p>
          <p className="text-xs text-on-surface-variant">{fechaHora(r.fecha)} · {r.revisor}</p>
          {r.observaciones && <p className="mt-1 whitespace-pre-line text-sm text-on-surface-variant">{r.observaciones}</p>}
        </li>
      ))}
    </ol>
  );
}
