"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addDays, addMonths, format, startOfMonth } from "date-fns";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Autocompletar, buscarAliados, EntradaCantidad, ErrorFormulario } from "@/components/controles";
import { Boton, Campo, claseEntrada } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useCatalogos } from "@/lib/consultas";
import { ESTADOS_FUENTE, MONEDAS, TIPOS_APORTE, TIPOS_FUENTE } from "@/lib/esquemas";
import type { Borrador, Previsualizacion } from "./tipos";

type FilaFuente = { tipoFuente: string; tipoAporte: string; aliadoId: string; aliado: string; monto: string; moneda: string; estado: string };

const iso = (d: Date) => format(d, "yyyy-MM-dd");

/**
 * Formalizar la propuesta: la IA extrae del borrador los datos de registro (título, resumen, presupuesto, fuentes,
 * duración); el usuario los revisa, completa lo que falte y se crea el proyecto "En elaboración" con el documento
 * técnico y el cronograma base adjuntos.
 */
export function Formalizar({ borrador, onCerrar }: { borrador: Borrador; onCerrar: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const catalogos = useCatalogos();
  const [error, setError] = useState<string>();
  const [titulo, setTitulo] = useState(borrador.tituloTentativo);
  const [resumen, setResumen] = useState("");
  const [programaId, setProgramaId] = useState(borrador.programaId ? String(borrador.programaId) : "");
  const [tipoProyectoId, setTipoProyectoId] = useState("1");
  const [fechaInicio, setFechaInicio] = useState(iso(startOfMonth(addMonths(new Date(), 1))));
  const [fechaFin, setFechaFin] = useState("");
  const [moneda, setMoneda] = useState("COP");
  const [presupuesto, setPresupuesto] = useState("");
  const [tasa, setTasa] = useState("");
  const [montoSolicitado, setMontoSolicitado] = useState("");
  const [fuentes, setFuentes] = useState<FilaFuente[]>([]);
  const [pendientes, setPendientes] = useState<string[]>([]);
  const [adjuntarDocumento, setAdjuntarDocumento] = useState(true);
  const [adjuntarCronograma, setAdjuntarCronograma] = useState(true);
  const [claveFuentes, setClaveFuentes] = useState(0);

  const previa = useMutation({
    mutationFn: () => api<Previsualizacion>(`/proyectos/asistente/formulaciones/${borrador.id}/formalizacion/previsualizar`, { method: "POST" }),
    onSuccess: (p) => {
      setTitulo(p.titulo || borrador.tituloTentativo);
      setResumen(p.resumen);
      if (p.programaId) setProgramaId(String(p.programaId));
      if (p.tipoProyectoId) setTipoProyectoId(String(p.tipoProyectoId));
      setMoneda(p.moneda);
      setPresupuesto(p.presupuestoTotal === null ? "" : String(p.presupuestoTotal));
      setMontoSolicitado(p.montoSolicitado === null ? "" : String(p.montoSolicitado));
      if (p.duracionMeses) setFechaFin(iso(addDays(addMonths(new Date(`${fechaInicio}T00:00:00`), p.duracionMeses), -1)));
      setFuentes(p.fuentes.map((f) => ({
        tipoFuente: f.tipoFuente, tipoAporte: f.tipoAporte, aliadoId: f.aliadoId ? String(f.aliadoId) : "", aliado: f.aliado ?? "",
        monto: f.monto === null ? "" : String(f.monto), moneda: f.moneda, estado: "Estimado",
      })));
      setClaveFuentes((c) => c + 1);
      setPendientes(p.pendientes);
      setAdjuntarCronograma(p.tieneCronograma);
    },
    onError: (e) => setError(e.message),
  });

  useEffect(() => {
    previa.mutate();
    // Solo al abrir el panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formalizar = useMutation({
    mutationFn: () =>
      api<{ proyectoId: number; codigo: string; advertencias: string[] }>(`/proyectos/asistente/formulaciones/${borrador.id}/formalizacion`, json("POST", {
        titulo: titulo.trim(),
        resumen: resumen.trim() || null,
        programaId: Number(programaId),
        tipoProyectoId: Number(tipoProyectoId),
        fechaInicio: fechaInicio || null,
        fechaFin: fechaFin || null,
        moneda: presupuesto ? moneda : null,
        presupuestoTotal: presupuesto ? Number(presupuesto) : null,
        tasaCambio: moneda !== "COP" && tasa ? Number(tasa) : null,
        fuentes: fuentes.filter((f) => Number(f.monto) > 0).map((f) => ({
          aliadoId: f.aliadoId ? Number(f.aliadoId) : null, tipoFuente: f.tipoFuente, tipoAporte: f.tipoAporte,
          moneda: f.moneda, monto: Number(f.monto), tasaCambio: f.moneda !== "COP" && tasa ? Number(tasa) : null, estado: f.estado,
        })),
        convocatoriaId: borrador.convocatoriaId,
        montoSolicitado: montoSolicitado ? Number(montoSolicitado) : null,
        adjuntarDocumento,
        adjuntarCronograma: adjuntarCronograma && borrador.cronogramaPropuestoJson !== null,
      })),
    onSuccess: async (r) => {
      toast.success(`Propuesta ${r.codigo} creada en "En elaboración"`);
      r.advertencias.forEach((a) => toast.warning(a));
      await queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });
      await queryClient.invalidateQueries({ queryKey: ["formulaciones"] });
      router.push(`/proyectos/${r.proyectoId}`);
    },
    onError: (e) => setError(e.message),
  });

  const cambiarFuente = (i: number, cambio: Partial<FilaFuente>) => setFuentes((fs) => fs.map((f, j) => (j === i ? { ...f, ...cambio } : f)));
  const listo = titulo.trim().length >= 10 && programaId !== "" && !previa.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-formalizar"
        className="my-6 flex w-full max-w-4xl flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-xl">
        <div>
          <h2 id="titulo-formalizar" className="text-lg font-semibold text-on-surface">Formalizar propuesta</h2>
          <p className="text-sm text-on-surface-variant">
            Se creará el proyecto en estado &quot;En elaboración&quot; con estos datos. Nada de lo que falte es obligatorio ahora: puedes completarlo
            después en la ficha del proyecto antes de enviarlo a revisión del Coordinador.
          </p>
        </div>

        {previa.isPending ? (
          <p role="status" className="py-10 text-center text-sm text-on-surface-variant">La IA está leyendo la propuesta para preparar los datos…</p>
        ) : (
          <>
            <ErrorFormulario mensaje={error} />
            {pendientes.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-on-surface dark:bg-amber-950/40">
                <p className="font-semibold">Pendiente según la IA</p>
                <ul className="mt-1 list-disc pl-5">{pendientes.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Campo id="f-titulo" etiqueta="Título" obligatorio>
                  <input id="f-titulo" className={claseEntrada} value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={300} />
                </Campo>
              </div>
              <div className="md:col-span-2">
                <Campo id="f-resumen" etiqueta="Resumen">
                  <textarea id="f-resumen" rows={5} className={claseEntrada} value={resumen} onChange={(e) => setResumen(e.target.value)} maxLength={4000} />
                </Campo>
              </div>
              <Campo id="f-programa" etiqueta="Programa" obligatorio>
                <select id="f-programa" className={claseEntrada} value={programaId} onChange={(e) => setProgramaId(e.target.value)}>
                  <option value="">Seleccione…</option>
                  {catalogos.data?.programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </Campo>
              <Campo id="f-tipo" etiqueta="Tipo de proyecto" obligatorio>
                <select id="f-tipo" className={claseEntrada} value={tipoProyectoId} onChange={(e) => setTipoProyectoId(e.target.value)}>
                  {catalogos.data?.tiposProyecto.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                </select>
              </Campo>
              <Campo id="f-inicio" etiqueta="Fecha de inicio prevista">
                <input id="f-inicio" type="date" className={claseEntrada} value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
              </Campo>
              <Campo id="f-fin" etiqueta="Fecha de fin prevista">
                <input id="f-fin" type="date" className={claseEntrada} value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
              </Campo>
              <Campo id="f-moneda" etiqueta="Moneda">
                <select id="f-moneda" className={claseEntrada} value={moneda} onChange={(e) => setMoneda(e.target.value)}>
                  {MONEDAS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Campo>
              <Campo id="f-presupuesto" etiqueta="Presupuesto total">
                <EntradaCantidad id="f-presupuesto" valor={presupuesto} onCambio={setPresupuesto} enPalabras />
              </Campo>
              {moneda !== "COP" && (
                <Campo id="f-tasa" etiqueta={`Tasa de cambio (COP por 1 ${moneda})`}>
                  <EntradaCantidad id="f-tasa" valor={tasa} onCambio={setTasa} decimales={4} />
                </Campo>
              )}
              {borrador.convocatoriaId && (
                <Campo id="f-solicitado" etiqueta={`Monto solicitado a ${borrador.convocatoriaNombre ?? "la convocatoria"}`}>
                  <EntradaCantidad id="f-solicitado" valor={montoSolicitado} onCambio={setMontoSolicitado} enPalabras />
                </Campo>
              )}
            </div>

            <fieldset className="flex flex-col gap-3 rounded-lg border border-outline-variant p-4">
              <legend className="px-1 text-sm font-semibold text-on-surface">Fuentes de financiación</legend>
              {fuentes.length === 0 && <p className="text-sm text-on-surface-variant">El borrador no menciona fuentes con monto. Puedes agregarlas aquí o después.</p>}
              {fuentes.map((f, i) => (
                <div key={`${claveFuentes}-${i}`} className="grid gap-2 border-b border-outline-variant/50 pb-3 md:grid-cols-3">
                  <Campo id={`ff-tipo-${i}`} etiqueta="Tipo">
                    <select id={`ff-tipo-${i}`} className={claseEntrada} value={f.tipoFuente} onChange={(e) => cambiarFuente(i, { tipoFuente: e.target.value })}>
                      {TIPOS_FUENTE.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Campo>
                  <Campo id={`ff-aliado-${i}`} etiqueta="Aliado">
                    <Autocompletar id={`ff-aliado-${i}`} valor={f.aliadoId} etiquetaInicial={f.aliado || undefined}
                      onCambio={(v, etiqueta) => cambiarFuente(i, { aliadoId: v, aliado: etiqueta })} buscar={buscarAliados} claveConsulta="buscar-aliados" placeholder="Nombre o NIT" />
                  </Campo>
                  <Campo id={`ff-aporte-${i}`} etiqueta="Aporte">
                    <select id={`ff-aporte-${i}`} className={claseEntrada} value={f.tipoAporte} onChange={(e) => cambiarFuente(i, { tipoAporte: e.target.value })}>
                      {TIPOS_APORTE.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Campo>
                  <Campo id={`ff-monto-${i}`} etiqueta={`Monto (${f.moneda})`}>
                    <EntradaCantidad id={`ff-monto-${i}`} valor={f.monto} onCambio={(v) => cambiarFuente(i, { monto: v })} enPalabras />
                  </Campo>
                  <Campo id={`ff-estado-${i}`} etiqueta="Estado">
                    <select id={`ff-estado-${i}`} className={claseEntrada} value={f.estado} onChange={(e) => cambiarFuente(i, { estado: e.target.value })}>
                      {ESTADOS_FUENTE.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Campo>
                  <div className="flex items-end">
                    <Boton variante="peligro" onClick={() => setFuentes((fs) => fs.filter((_, j) => j !== i))}>Quitar</Boton>
                  </div>
                </div>
              ))}
              <div>
                <Boton variante="secundario" onClick={() => setFuentes((fs) => [...fs, { tipoFuente: "Convocatoria", tipoAporte: "Efectivo", aliadoId: "", aliado: "", monto: "", moneda, estado: "Estimado" }])}>
                  ＋ Fuente
                </Boton>
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-sm font-semibold text-on-surface">Documentos para el Coordinador y el Director</legend>
              <label className="flex items-center gap-2 text-sm text-on-surface">
                <input type="checkbox" checked={adjuntarDocumento} onChange={(e) => setAdjuntarDocumento(e.target.checked)} />
                Adjuntar el documento técnico (.docx) como &quot;Propuesta técnica&quot;
              </label>
              <label className="flex items-center gap-2 text-sm text-on-surface">
                <input type="checkbox" checked={adjuntarCronograma} disabled={!borrador.cronogramaPropuestoJson}
                  onChange={(e) => setAdjuntarCronograma(e.target.checked)} />
                Adjuntar el cronograma base (.xlsx){!borrador.cronogramaPropuestoJson && " — aún no se ha generado"}
              </label>
            </fieldset>
          </>
        )}

        <div className="flex flex-wrap gap-3 border-t border-outline-variant pt-4">
          <Boton disabled={!listo || formalizar.isPending} onClick={() => { setError(undefined); formalizar.mutate(); }}>
            {formalizar.isPending ? "Creando la propuesta…" : "Crear propuesta"}
          </Boton>
          <Boton variante="secundario" onClick={onCerrar} disabled={formalizar.isPending}>Cancelar</Boton>
          {!programaId && !previa.isPending && <p className="self-center text-xs text-error">Seleccione el programa para continuar.</p>}
        </div>
      </div>
    </div>
  );
}
