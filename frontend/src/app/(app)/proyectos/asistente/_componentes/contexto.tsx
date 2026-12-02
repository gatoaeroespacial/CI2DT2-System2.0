"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Autocompletar } from "@/components/controles";
import { Boton, Campo, claseEntrada } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useCatalogos } from "@/lib/consultas";
import { fechaCortaUtc } from "@/lib/formato";
import { buscarConvocatorias, type Borrador, type PlantillaItem } from "./tipos";

type DocumentoTdr = { id: number; nombreArchivo: string; fechaSubida: string };

/** Datos de la propuesta: título, idea central, programa, convocatoria, términos de referencia y plantilla. */
export function PanelContexto({ borrador }: { borrador: Borrador }) {
  const queryClient = useQueryClient();
  const catalogos = useCatalogos();
  const archivo = useRef<HTMLInputElement>(null);
  const [titulo, setTitulo] = useState(borrador.tituloTentativo);
  const [idea, setIdea] = useState(borrador.ideaCentral ?? "");
  const [plantillaId, setPlantillaId] = useState("");
  const editable = borrador.proyectoId === null;
  const base = `/proyectos/asistente/formulaciones/${borrador.id}`;
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });

  const contexto = useMutation({
    mutationFn: (cuerpo: Record<string, unknown>) => api(`${base}/contexto`, json("PUT", cuerpo)),
    onSuccess: async () => {
      toast.success("Datos actualizados");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const tdrArchivo = useMutation({
    mutationFn: async () => {
      const seleccionado = archivo.current?.files?.[0];
      if (!seleccionado) throw new Error("Seleccione el archivo de los términos de referencia (PDF o DOCX).");
      const formulario = new FormData();
      formulario.append("archivo", seleccionado);
      return api(`${base}/tdr`, { method: "POST", body: formulario });
    },
    onSuccess: async () => {
      if (archivo.current) archivo.current.value = "";
      toast.success("Términos de referencia cargados: el asistente los usará al redactar");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const documentosTdr = useQuery({
    queryKey: ["tdr-convocatoria", borrador.convocatoriaId],
    queryFn: () => api<DocumentoTdr[]>(`/proyectos/asistente/convocatorias/${borrador.convocatoriaId}/documentos-tdr`),
    enabled: borrador.convocatoriaId !== null,
  });

  const tdrConvocatoria = useMutation({
    mutationFn: (documentoId: number) => api(`${base}/tdr/convocatoria/${documentoId}`, { method: "POST" }),
    onSuccess: async () => {
      toast.success("Términos de referencia de la convocatoria cargados");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const plantillas = useQuery({
    queryKey: ["plantillas", borrador.convocatoriaId ?? ""],
    queryFn: () => api<PlantillaItem[]>(`/proyectos/asistente/plantillas${borrador.convocatoriaId ? `?convocatoriaId=${borrador.convocatoriaId}` : ""}`),
  });

  const aplicar = useMutation({
    mutationFn: () => api<{ seccionesNuevas: number }>(`${base}/plantilla/${plantillaId}`, { method: "POST" }),
    onSuccess: async (r) => {
      setPlantillaId("");
      toast.success(`Plantilla aplicada: ${r.seccionesNuevas} sección(es) nueva(s); se conservó lo redactado`);
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <section className="flex h-full min-h-0 flex-col overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
      <h2 className="text-lg font-semibold text-on-surface">Datos de la propuesta</h2>
      <p className="mb-4 text-sm text-on-surface-variant">El asistente usa estos datos como contexto en cada respuesta y redacción.</p>
      <fieldset disabled={!editable} className="flex flex-col gap-4">
        <Campo id="c-titulo" etiqueta="Título tentativo">
          <input id="c-titulo" className={claseEntrada} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        </Campo>
        <Campo id="c-idea" etiqueta="Idea central" ayuda="El asistente la propone cuando acuerdan el enfoque; puedes ajustarla.">
          <textarea id="c-idea" rows={4} className={claseEntrada} value={idea} onChange={(e) => setIdea(e.target.value)} />
        </Campo>
        <div>
          <Boton disabled={contexto.isPending} onClick={() => contexto.mutate({ tituloTentativo: titulo, ideaCentral: idea })}>Guardar</Boton>
        </div>

        <Campo id="c-programa" etiqueta="Programa">
          <select id="c-programa" className={claseEntrada} value={borrador.programaId ?? ""}
            onChange={(e) => e.target.value && contexto.mutate({ programaId: Number(e.target.value) })}>
            <option value="">Sin definir</option>
            {catalogos.data?.programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </Campo>

        <Campo id="c-convocatoria" etiqueta="Convocatoria del catálogo">
          <Autocompletar key={borrador.convocatoriaId ?? "ninguna"} id="c-convocatoria" valor={borrador.convocatoriaId ? String(borrador.convocatoriaId) : ""}
            etiquetaInicial={borrador.convocatoriaId ? borrador.convocatoriaNombre ?? undefined : undefined}
            onCambio={(v) => v && contexto.mutate({ convocatoriaId: Number(v) })} buscar={buscarConvocatorias} claveConsulta="buscar-convocatorias"
            placeholder="Nombre o número" />
        </Campo>
        {borrador.convocatoriaId && (
          <div>
            <Boton variante="secundario" onClick={() => contexto.mutate({ quitarConvocatoria: true })}>Quitar convocatoria</Boton>
          </div>
        )}

        <div className="flex flex-col gap-2 rounded-lg border border-outline-variant/60 p-3">
          <p className="text-sm font-semibold text-on-surface">
            Términos de referencia {borrador.tieneTdr ? <span className="text-success">✓ cargados</span> : <span className="font-normal text-on-surface-variant">(no cargados)</span>}
          </p>
          {documentosTdr.data && documentosTdr.data.length > 0 && (
            <ul className="flex flex-col gap-1 text-sm">
              {documentosTdr.data.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>{d.nombreArchivo} <span className="text-xs text-on-surface-variant">({fechaCortaUtc(d.fechaSubida)})</span></span>
                  <Boton variante="secundario" disabled={tdrConvocatoria.isPending} onClick={() => tdrConvocatoria.mutate(d.id)}>Usar este</Boton>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="c-tdr" className="sr-only">Archivo de términos de referencia</label>
            <input id="c-tdr" ref={archivo} type="file" accept=".pdf,.docx" className="text-sm" />
            <Boton variante="secundario" disabled={tdrArchivo.isPending} onClick={() => tdrArchivo.mutate()}>
              {tdrArchivo.isPending ? "Leyendo…" : "Cargar archivo"}
            </Boton>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-outline-variant/60 p-3">
          <p className="text-sm font-semibold text-on-surface">Plantilla: <span className="font-normal">{borrador.plantilla ?? "estructura general"}</span></p>
          <div className="flex flex-wrap gap-2">
            <label htmlFor="c-plantilla" className="sr-only">Aplicar otra plantilla</label>
            <select id="c-plantilla" className={`${claseEntrada} max-w-md`} value={plantillaId} onChange={(e) => setPlantillaId(e.target.value)}>
              <option value="">Aplicar otra plantilla…</option>
              {plantillas.data?.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({p.totalSecciones})</option>)}
            </select>
            <Boton variante="secundario" disabled={!plantillaId || aplicar.isPending} onClick={() => aplicar.mutate()}>Aplicar</Boton>
          </div>
          <p className="text-xs text-on-surface-variant">Agrega las secciones que falten en el orden de la plantilla; lo ya redactado se conserva.</p>
        </div>
      </fieldset>
    </section>
  );
}

type Evaluacion = {
  nivelAlineacion: string;
  resumenEjecutivo: string;
  nivelViabilidad: string;
  analisisCompetitividad: string;
  fortalezas: string[];
  riesgosCriticos: string[];
  recomendaciones: { codigoSeccion: string; tituloSeccion: string; prioridad: string; idCriterio: string; problema: string; accionConcreta: string }[];
};

/** Evalúa el borrador frente a los términos de referencia y permite pedir al asistente que aplique cada recomendación. */
export function PanelEvaluacion({ borrador, onPedirAlAsistente }: { borrador: Borrador; onPedirAlAsistente: (texto: string) => void }) {
  const evaluar = useMutation({
    mutationFn: () => api<Evaluacion>("/proyectos/asistente/evaluar-alineacion", json("POST", {
      textoProyecto: null, seccionesProyecto: null, borradorId: borrador.id, textoTdr: null, convocatoriaId: null, documentoTdrId: null, nombreConvocatoria: null,
    })),
    onError: (e) => toast.error(e.message),
  });
  const r = evaluar.data;

  return (
    <section className="flex h-full min-h-0 flex-col overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
      <h2 className="text-lg font-semibold text-on-surface">Evaluar frente a la convocatoria</h2>
      <p className="mb-4 text-sm text-on-surface-variant">
        La IA extrae los criterios de los términos de referencia, busca evidencia en el borrador y propone mejoras por sección.
      </p>
      {!borrador.tieneTdr ? (
        <p className="rounded-lg bg-surface-container-low p-3 text-sm text-on-surface">Carga primero los términos de referencia en &quot;Datos, convocatoria y plantilla&quot;.</p>
      ) : (
        <div>
          <Boton disabled={evaluar.isPending} onClick={() => evaluar.mutate()}>{evaluar.isPending ? "Evaluando… (puede tardar un minuto)" : r ? "Evaluar de nuevo" : "Evaluar"}</Boton>
        </div>
      )}
      {r && (
        <div className="mt-4 flex flex-col gap-4 text-sm">
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full bg-primary-fixed/50 px-3 py-1 font-semibold text-primary">Alineación: {r.nivelAlineacion}</span>
            <span className="rounded-full bg-surface-container px-3 py-1 font-semibold text-on-surface">Viabilidad: {r.nivelViabilidad}</span>
          </div>
          <p className="text-on-surface">{r.resumenEjecutivo}</p>
          {r.fortalezas.length > 0 && (
            <div>
              <p className="font-semibold text-on-surface">Fortalezas</p>
              <ul className="list-disc pl-5">{r.fortalezas.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          )}
          {r.riesgosCriticos.length > 0 && (
            <div>
              <p className="font-semibold text-error">Riesgos críticos</p>
              <ul className="list-disc pl-5">{r.riesgosCriticos.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          )}
          {r.recomendaciones.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-on-surface">Recomendaciones</p>
              {r.recomendaciones.map((rec, i) => (
                <div key={i} className="rounded-lg border border-outline-variant/60 p-3">
                  <p className="font-medium text-on-surface">{rec.tituloSeccion} <span className="text-xs text-on-surface-variant">· prioridad {rec.prioridad}</span></p>
                  <p className="text-on-surface-variant">{rec.problema}</p>
                  <p className="mt-1 text-on-surface">{rec.accionConcreta}</p>
                  <div className="mt-2">
                    <Boton variante="secundario" onClick={() => onPedirAlAsistente(`Aplica esta mejora en la sección "${rec.tituloSeccion}": ${rec.accionConcreta}`)}>
                      Pedírselo al asistente
                    </Boton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
