"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ConfirmacionAccion } from "@/components/confirmacion-accion";
import { Autocompletar, BarraAvance, ErrorFormulario } from "@/components/controles";
import { Boton, Campo, Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useCatalogos } from "@/lib/consultas";
import { fechaHora } from "@/lib/formato";
import { buscarConvocatorias, ESTADOS_BORRADOR, type BorradorResumen, type PlantillaDetalle, type PlantillaItem } from "./_componentes/tipos";

/** Asistente de formulación: formulaciones guardadas, inicio de una nueva y plantillas reutilizables. */
export default function AsistenteFormulacion() {
  const [nueva, setNueva] = useState(false);
  const borradores = useQuery({
    queryKey: ["formulaciones"],
    queryFn: () => api<BorradorResumen[]>("/proyectos/asistente/borradores"),
  });
  const queryClient = useQueryClient();
  const eliminar = useMutation({
    mutationFn: (id: number) => api<void>(`/proyectos/asistente/formulaciones/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success("Formulación eliminada");
      await queryClient.invalidateQueries({ queryKey: ["formulaciones"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <Encabezado
        titulo="Asistente de formulación"
        descripcion="Construye la propuesta conversando con la IA: ella sigue la plantilla de la convocatoria, redacta las secciones, arma el cronograma base y, cuando estés listo, formaliza la propuesta."
      >
        <div className="flex flex-wrap gap-2">
          <Link
            href="/proyectos/asistente/evaluar"
            className="inline-flex min-h-11 items-center rounded-lg border border-outline-variant px-4 text-sm font-semibold text-on-surface hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Evaluar un documento
          </Link>
          {!nueva && <Boton onClick={() => setNueva(true)}>Nueva formulación</Boton>}
        </div>
      </Encabezado>

      {nueva && <NuevaFormulacion onCancelar={() => setNueva(false)} />}

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-on-surface">Mis formulaciones</h2>
        {borradores.isPending ? (
          <Cargando />
        ) : borradores.isError ? (
          <EstadoError mensaje={borradores.error.message} onReintentar={() => borradores.refetch()} />
        ) : borradores.data.length === 0 ? (
          <EstadoVacio titulo="Aún no tienes formulaciones" descripcion="Inicia una nueva: la conversación y el borrador se guardan para retomarlos cuando quieras." />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {borradores.data.map((b) => (
              <li
                key={b.id}
                className="flex h-full flex-col rounded-xl border border-outline-variant bg-surface-container-lowest transition-colors focus-within:border-primary hover:border-primary hover:bg-surface-container-low"
              >
                <Link
                  href={`/proyectos/asistente/${b.id}`}
                  className="flex flex-1 flex-col gap-3 rounded-t-xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-on-surface">{b.tituloTentativo}</p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${b.proyectoId ? "bg-success/15 text-success" : "bg-primary-fixed/40 text-primary"}`}>
                      {ESTADOS_BORRADOR[b.estadoAvance] ?? b.estadoAvance}
                    </span>
                  </div>
                  <BarraAvance valor={b.totalSecciones ? Math.round((b.seccionesCompletadas / b.totalSecciones) * 100) : 0} />
                  <p className="text-xs text-on-surface-variant">
                    {b.seccionesCompletadas} de {b.totalSecciones} secciones
                    {b.plantilla ? ` · ${b.plantilla}` : ""}
                    {b.convocatoriaNombre ? ` · ${b.convocatoriaNombre}` : ""}
                  </p>
                </Link>
                <div className="flex items-center justify-between gap-2 px-4 pb-2">
                  <p className="text-xs text-on-surface-variant">Actualizada {fechaHora(b.actualizadoEn ?? b.creadoEn)}</p>
                  {!b.proyectoId && (
                    <ConfirmacionAccion
                      etiqueta="Eliminar"
                      titulo={`Eliminar la formulación "${b.tituloTentativo}"`}
                      descripcion="Se borran el borrador, la conversación con el asistente y el cronograma base. Esta acción no se puede deshacer desde la aplicación."
                      textoConfirmar="Sí, eliminar"
                      disabled={eliminar.isPending}
                      onConfirmar={() => eliminar.mutate(b.id)}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Plantillas />
    </>
  );
}

function NuevaFormulacion({ onCancelar }: { onCancelar: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const catalogos = useCatalogos();
  const [titulo, setTitulo] = useState("");
  const [idea, setIdea] = useState("");
  const [programaId, setProgramaId] = useState("");
  const [convocatoriaId, setConvocatoriaId] = useState("");
  const [plantillaId, setPlantillaId] = useState("");
  const [error, setError] = useState<string>();
  const plantillas = useQuery({
    queryKey: ["plantillas", convocatoriaId],
    queryFn: () => api<PlantillaItem[]>(`/proyectos/asistente/plantillas${convocatoriaId ? `?convocatoriaId=${convocatoriaId}` : ""}`),
  });

  const crear = useMutation({
    mutationFn: () =>
      api<{ id: number }>("/proyectos/asistente/formulaciones", json("POST", {
        tituloTentativo: titulo.trim() || null,
        ideaCentral: idea.trim() || null,
        programaId: programaId ? Number(programaId) : null,
        convocatoriaId: convocatoriaId ? Number(convocatoriaId) : null,
        plantillaId: plantillaId ? Number(plantillaId) : null,
      })),
    onSuccess: async ({ id }) => {
      await queryClient.invalidateQueries({ queryKey: ["formulaciones"] });
      router.push(`/proyectos/asistente/${id}`);
    },
    onError: (e) => setError(e.message),
  });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    crear.mutate();
  };

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-surface-container-lowest p-5">
      <div>
        <h2 className="text-base font-semibold text-on-surface">Nueva formulación</h2>
        <p className="text-sm text-on-surface-variant">Nada es obligatorio: puedes empezar solo con la idea y completar lo demás conversando con el asistente.</p>
      </div>
      <ErrorFormulario mensaje={error} />
      <div className="grid gap-4 md:grid-cols-2">
        <Campo id="nf-titulo" etiqueta="Título tentativo">
          <input id="nf-titulo" className={claseEntrada} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="La IA puede proponerlo después" />
        </Campo>
        <Campo id="nf-programa" etiqueta="Programa">
          <select id="nf-programa" className={claseEntrada} value={programaId} onChange={(e) => setProgramaId(e.target.value)}>
            <option value="">Sin definir</option>
            {catalogos.data?.programas.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo id="nf-convocatoria" etiqueta="Convocatoria del catálogo (opcional)">
          <Autocompletar id="nf-convocatoria" valor={convocatoriaId} onCambio={(v) => { setConvocatoriaId(v); setPlantillaId(""); }}
            buscar={buscarConvocatorias} claveConsulta="buscar-convocatorias" placeholder="Nombre o número" />
        </Campo>
        <Campo id="nf-plantilla" etiqueta="Plantilla del documento técnico"
          ayuda="Define la barra de secciones. Puedes cargar una nueva abajo, en Plantillas.">
          <select id="nf-plantilla" className={claseEntrada} value={plantillaId} onChange={(e) => setPlantillaId(e.target.value)}>
            <option value="">Estructura general de proyecto (11 secciones)</option>
            {plantillas.data?.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre} ({p.totalSecciones} secciones)</option>
            ))}
          </select>
        </Campo>
      </div>
      <Campo id="nf-idea" etiqueta="Idea del proyecto" ayuda="¿Qué problema quieres resolver, con quién y dónde? Puedes dejarlo para la conversación.">
        <textarea id="nf-idea" rows={3} className={claseEntrada} value={idea} onChange={(e) => setIdea(e.target.value)} />
      </Campo>
      <div className="flex gap-3">
        <Boton type="submit" disabled={crear.isPending}>{crear.isPending ? "Preparando…" : "Empezar a formular"}</Boton>
        <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>
      </div>
    </form>
  );
}

/** Plantillas reutilizables: la IA lee el anexo técnico y guarda su estructura de secciones. */
function Plantillas() {
  const queryClient = useQueryClient();
  const archivo = useRef<HTMLInputElement>(null);
  const [nombre, setNombre] = useState("");
  const [convocatoriaId, setConvocatoriaId] = useState("");
  const [claveConvocatoria, setClaveConvocatoria] = useState(0);
  const [detalle, setDetalle] = useState<number | null>(null);
  const plantillas = useQuery({ queryKey: ["plantillas", ""], queryFn: () => api<PlantillaItem[]>("/proyectos/asistente/plantillas") });
  const vista = useQuery({
    queryKey: ["plantilla", detalle],
    queryFn: () => api<PlantillaDetalle>(`/proyectos/asistente/plantillas/${detalle}`),
    enabled: detalle !== null,
  });

  const cargar = useMutation({
    mutationFn: async () => {
      const seleccionado = archivo.current?.files?.[0];
      if (!seleccionado) throw new Error("Seleccione el archivo de la plantilla (PDF o DOCX).");
      const formulario = new FormData();
      formulario.append("archivo", seleccionado);
      if (nombre.trim()) formulario.append("nombre", nombre.trim());
      if (convocatoriaId) formulario.append("convocatoriaId", convocatoriaId);
      return api<PlantillaDetalle>("/proyectos/asistente/plantillas", { method: "POST", body: formulario });
    },
    onSuccess: async (p) => {
      toast.success(`Plantilla lista: ${p.secciones.length} secciones`);
      setNombre("");
      setConvocatoriaId("");
      setClaveConvocatoria((c) => c + 1);
      if (archivo.current) archivo.current.value = "";
      setDetalle(p.id);
      await queryClient.invalidateQueries({ queryKey: ["plantillas"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const eliminar = useMutation({
    mutationFn: (id: number) => api(`/proyectos/asistente/plantillas/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      setDetalle(null);
      await queryClient.invalidateQueries({ queryKey: ["plantillas"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
      <div>
        <h2 className="text-base font-semibold text-on-surface">Plantillas de documento técnico</h2>
        <p className="text-sm text-on-surface-variant">
          Carga el anexo o formato que exige la convocatoria (por ejemplo, &quot;Anexo 2. Documento técnico&quot;). La IA identifica sus secciones,
          subsecciones, campos y tablas, y cualquier investigador puede usarla para formular.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <Campo id="pl-archivo" etiqueta="Archivo (PDF o DOCX)">
          <input id="pl-archivo" ref={archivo} type="file" accept=".pdf,.docx" className="text-sm" />
        </Campo>
        <Campo id="pl-nombre" etiqueta="Nombre (opcional)">
          <input id="pl-nombre" className={claseEntrada} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="La IA propone uno" />
        </Campo>
        <Campo id="pl-convocatoria" etiqueta="Convocatoria (opcional)">
          <Autocompletar key={claveConvocatoria} id="pl-convocatoria" valor={convocatoriaId} onCambio={(v) => setConvocatoriaId(v)}
            buscar={buscarConvocatorias} claveConsulta="buscar-convocatorias" placeholder="Asociarla a una convocatoria" />
        </Campo>
        <Boton disabled={cargar.isPending} onClick={() => cargar.mutate()}>{cargar.isPending ? "La IA está leyendo…" : "Cargar plantilla"}</Boton>
      </div>

      {plantillas.data && plantillas.data.length > 0 && (
        <ul className="divide-y divide-outline-variant/60 rounded-lg border border-outline-variant/60">
          {plantillas.data.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-on-surface">{p.nombre}</p>
                  <p className="text-xs text-on-surface-variant">
                    {p.totalSecciones} secciones{p.convocatoria ? ` · ${p.convocatoria}` : ""}{p.nombreArchivo ? ` · ${p.nombreArchivo}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Boton variante="secundario" onClick={() => setDetalle(detalle === p.id ? null : p.id)}>
                    {detalle === p.id ? "Ocultar" : "Ver secciones"}
                  </Boton>
                  <ConfirmacionAccion etiqueta="Retirar" titulo={`Retirar la plantilla "${p.nombre}"`}
                    descripcion="Las formulaciones que ya la usan conservan sus secciones." textoConfirmar="Sí, retirar"
                    onConfirmar={() => eliminar.mutate(p.id)} />
                </div>
              </div>
              {detalle === p.id && vista.data && (
                <ol className="flex flex-col gap-1 rounded-md bg-surface-container-low p-3 text-sm">
                  {vista.data.secciones.map((s, i) => (
                    <li key={i} className={s.nivel > 1 ? "pl-5 text-on-surface-variant" : "font-medium text-on-surface"} title={s.guia ?? undefined}>
                      {s.numero ? `${s.numero}. ` : ""}{s.titulo}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
