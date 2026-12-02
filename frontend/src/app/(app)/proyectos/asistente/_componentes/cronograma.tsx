"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Boton, Campo, claseEntrada } from "@/components/ui";
import { api, json } from "@/lib/api";
import { descargarArchivo, leerCronograma, TIPOS_HITO, type Borrador, type Cronograma } from "./tipos";

/**
 * Cronograma base: lo arma la IA a partir del borrador (fases, actividades, hitos y avances esperados por mes).
 * No es el cronograma oficial; se adjunta a la propuesta para que el Director dimensione el proyecto y, tras la
 * aprobación, sus hitos se crean en el cronograma del proyecto.
 */
export function PanelCronograma({ borrador }: { borrador: Borrador }) {
  const queryClient = useQueryClient();
  const guardado = leerCronograma(borrador.cronogramaPropuestoJson);
  const [edicion, setEdicion] = useState<Cronograma | null>(null);
  const [instrucciones, setInstrucciones] = useState("");
  const editable = borrador.proyectoId === null;
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });

  const generar = useMutation({
    mutationFn: () => api<Cronograma>(`/proyectos/asistente/formulaciones/${borrador.id}/cronograma/generar`, json("POST", { instrucciones: instrucciones.trim() || null })),
    onSuccess: async () => {
      setInstrucciones("");
      setEdicion(null);
      toast.success("Cronograma base generado");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const guardar = useMutation({
    mutationFn: (c: Cronograma) => api<Cronograma>(`/proyectos/asistente/formulaciones/${borrador.id}/cronograma`, json("PUT", c)),
    onSuccess: async () => {
      setEdicion(null);
      toast.success("Cronograma guardado");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const descargar = useMutation({
    mutationFn: () => descargarArchivo(`/proyectos/asistente/formulaciones/${borrador.id}/cronograma/xlsx`, `Cronograma base - ${borrador.tituloTentativo.slice(0, 60)}.xlsx`),
    onError: (e) => toast.error(e.message),
  });

  const cronograma = edicion ?? guardado;

  return (
    <section className="flex h-full min-h-0 flex-col rounded-xl border border-outline-variant bg-surface-container-lowest">
      <header className="flex flex-col gap-1 border-b border-outline-variant px-5 py-4">
        <h2 className="text-lg font-semibold text-on-surface">Cronograma base</h2>
        <p className="text-sm text-on-surface-variant">
          Borrador de tiempos, hitos y avances esperados para que el Director dimensione la propuesta. Es opcional y no reemplaza el
          cronograma oficial: al formalizar se adjunta en Excel y, cuando el proyecto se apruebe, sus hitos se pueden crear automáticamente.
        </p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {!cronograma ? (
          <p className="py-6 text-center text-sm text-on-surface-variant">
            Aún no hay cronograma base. Conviene generarlo cuando la metodología o los paquetes de trabajo estén redactados.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-4 text-sm">
              <span><strong>{cronograma.duracionMeses}</strong> meses</span>
              <span><strong>{cronograma.fases.length}</strong> fases</span>
              <span><strong>{cronograma.fases.reduce((n, f) => n + f.hitos.length, 0)}</strong> hitos</span>
            </div>
            {cronograma.supuestos && <p className="rounded-lg bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant">Supuestos: {cronograma.supuestos}</p>}
            <Gantt cronograma={cronograma} />
            {edicion ? <EdicionCronograma cronograma={edicion} onCambio={setEdicion} /> : <ListaHitos cronograma={cronograma} />}
          </div>
        )}
      </div>

      <footer className="flex flex-col gap-2 border-t border-outline-variant px-5 py-3">
        {edicion ? (
          <div className="flex gap-2">
            <Boton disabled={guardar.isPending} onClick={() => guardar.mutate(edicion)}>{guardar.isPending ? "Guardando…" : "Guardar cambios"}</Boton>
            <Boton variante="secundario" onClick={() => setEdicion(null)}>Descartar</Boton>
          </div>
        ) : (
          <>
            {editable && (
              <Campo id="instrucciones-cronograma" etiqueta="Indicaciones para la IA (opcional)">
                <input id="instrucciones-cronograma" className={claseEntrada} value={instrucciones} onChange={(e) => setInstrucciones(e.target.value)}
                  placeholder="Ej.: 36 meses, un hito de informe cada 6 meses, prueba piloto en el mes 24" disabled={generar.isPending} />
              </Campo>
            )}
            <div className="flex flex-wrap gap-2">
              {editable && (
                <Boton disabled={generar.isPending} onClick={() => generar.mutate()}>
                  {generar.isPending ? "La IA está planificando…" : cronograma ? "Regenerar con IA" : "Generar con IA"}
                </Boton>
              )}
              {cronograma && editable && <Boton variante="secundario" onClick={() => setEdicion(structuredClone(cronograma))}>Editar</Boton>}
              {cronograma && (
                <Boton variante="secundario" disabled={descargar.isPending} onClick={() => descargar.mutate()}>Descargar Excel</Boton>
              )}
            </div>
          </>
        )}
      </footer>
    </section>
  );
}

/** Diagrama de barras por mes: fases en verde y hitos como rombos ámbar. */
function Gantt({ cronograma }: { cronograma: Cronograma }) {
  const meses = Math.max(1, cronograma.duracionMeses);
  const posicion = (mes: number) => `${((mes - 1) / meses) * 100}%`;
  const ancho = (inicio: number, fin: number) => `${((fin - inicio + 1) / meses) * 100}%`;
  return (
    <figure className="flex flex-col gap-2" aria-label="Diagrama del cronograma por meses">
      <div className="ml-[38%] flex justify-between text-[10px] text-on-surface-variant" aria-hidden>
        <span>M1</span>
        <span>M{Math.ceil(meses / 2)}</span>
        <span>M{meses}</span>
      </div>
      {cronograma.fases.map((f) => (
        <div key={f.codigo} className="flex items-center gap-2 text-xs">
          <span className="w-[38%] shrink-0 truncate text-on-surface" title={f.nombre}><strong>{f.codigo}</strong> {f.nombre}</span>
          <div className="relative h-5 flex-1 rounded bg-surface-container-low">
            <div className="absolute inset-y-0 rounded bg-primary/80" style={{ left: posicion(f.mesInicio), width: ancho(f.mesInicio, f.mesFin) }}
              title={`Meses ${f.mesInicio} a ${f.mesFin}`} />
            {f.hitos.map((h) => (
              <span key={h.codigo} className="absolute top-0.5 h-4 w-4 -translate-x-1/2 rotate-45 rounded-sm border-2 border-surface-container-lowest bg-amber-500"
                style={{ left: `calc(${posicion(h.mes)} + ${100 / meses / 2}%)` }} title={`${h.codigo} ${h.nombre} (mes ${h.mes})`} />
            ))}
          </div>
        </div>
      ))}
      <figcaption className="text-[11px] text-on-surface-variant">Barras: duración de cada fase · Rombos: hitos.</figcaption>
    </figure>
  );
}

function ListaHitos({ cronograma }: { cronograma: Cronograma }) {
  return (
    <div className="flex flex-col gap-3">
      {cronograma.fases.map((f) => (
        <div key={f.codigo} className="rounded-lg border border-outline-variant/60 p-3">
          <p className="text-sm font-semibold text-on-surface">{f.codigo} · {f.nombre} <span className="font-normal text-on-surface-variant">(meses {f.mesInicio}–{f.mesFin})</span></p>
          {f.objetivo && <p className="text-xs text-on-surface-variant">{f.objetivo}</p>}
          {f.actividades.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-xs text-on-surface">
              {f.actividades.map((a) => (
                <li key={a.codigo}>{a.codigo} {a.nombre} · meses {a.mesInicio}–{a.mesFin}{a.responsable ? ` · ${a.responsable}` : ""}</li>
              ))}
            </ul>
          )}
          {f.hitos.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1 text-xs">
              {f.hitos.map((h) => (
                <li key={h.codigo} className="rounded bg-amber-50 px-2 py-1 text-on-surface dark:bg-amber-950/40">
                  <strong>◆ {h.codigo} {h.nombre}</strong> · {h.tipo} · mes {h.mes}
                  {h.avanceEsperado ? ` · Avance esperado: ${h.avanceEsperado}` : ""}
                  {h.evidencia ? ` · Evidencia: ${h.evidencia}` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/** Edición directa: duración, nombres y meses de fases e hitos. */
function EdicionCronograma({ cronograma, onCambio }: { cronograma: Cronograma; onCambio: (c: Cronograma) => void }) {
  const cambiar = (mutar: (c: Cronograma) => void) => {
    const copia = structuredClone(cronograma);
    mutar(copia);
    onCambio(copia);
  };
  const numero = (v: string) => Math.max(1, Number(v) || 1);
  return (
    <div className="flex flex-col gap-4">
      <Campo id="duracion-cronograma" etiqueta="Duración (meses)">
        <input id="duracion-cronograma" type="number" min={1} max={120} className={`${claseEntrada} max-w-32`} value={cronograma.duracionMeses}
          onChange={(e) => cambiar((c) => { c.duracionMeses = numero(e.target.value); })} />
      </Campo>
      {cronograma.fases.map((f, i) => (
        <fieldset key={i} className="flex flex-col gap-2 rounded-lg border border-outline-variant/60 p-3">
          <legend className="px-1 text-sm font-semibold text-on-surface">{f.codigo}</legend>
          <div className="grid gap-2 sm:grid-cols-[1fr_6rem_6rem_auto] sm:items-end">
            <Campo id={`fase-${i}`} etiqueta="Fase">
              <input id={`fase-${i}`} className={claseEntrada} value={f.nombre} onChange={(e) => cambiar((c) => { c.fases[i].nombre = e.target.value; })} />
            </Campo>
            <Campo id={`fase-${i}-ini`} etiqueta="Mes inicio">
              <input id={`fase-${i}-ini`} type="number" min={1} className={claseEntrada} value={f.mesInicio} onChange={(e) => cambiar((c) => { c.fases[i].mesInicio = numero(e.target.value); })} />
            </Campo>
            <Campo id={`fase-${i}-fin`} etiqueta="Mes fin">
              <input id={`fase-${i}-fin`} type="number" min={1} className={claseEntrada} value={f.mesFin} onChange={(e) => cambiar((c) => { c.fases[i].mesFin = numero(e.target.value); })} />
            </Campo>
            <Boton variante="peligro" onClick={() => cambiar((c) => { c.fases.splice(i, 1); })}>Quitar</Boton>
          </div>
          {f.hitos.map((h, j) => (
            <div key={j} className="grid gap-2 border-t border-outline-variant/40 pt-2 sm:grid-cols-[1fr_8rem_5rem_auto] sm:items-end">
              <Campo id={`hito-${i}-${j}`} etiqueta={`Hito ${h.codigo}`}>
                <input id={`hito-${i}-${j}`} className={claseEntrada} value={h.nombre} onChange={(e) => cambiar((c) => { c.fases[i].hitos[j].nombre = e.target.value; })} />
              </Campo>
              <Campo id={`hito-${i}-${j}-tipo`} etiqueta="Tipo">
                <select id={`hito-${i}-${j}-tipo`} className={claseEntrada} value={h.tipo} onChange={(e) => cambiar((c) => { c.fases[i].hitos[j].tipo = e.target.value; })}>
                  {TIPOS_HITO.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Campo>
              <Campo id={`hito-${i}-${j}-mes`} etiqueta="Mes">
                <input id={`hito-${i}-${j}-mes`} type="number" min={1} className={claseEntrada} value={h.mes} onChange={(e) => cambiar((c) => { c.fases[i].hitos[j].mes = numero(e.target.value); })} />
              </Campo>
              <Boton variante="peligro" onClick={() => cambiar((c) => { c.fases[i].hitos.splice(j, 1); })}>Quitar</Boton>
              <div className="sm:col-span-4">
                <Campo id={`hito-${i}-${j}-avance`} etiqueta="Avance o producto esperado">
                  <input id={`hito-${i}-${j}-avance`} className={claseEntrada} value={h.avanceEsperado ?? ""}
                    onChange={(e) => cambiar((c) => { c.fases[i].hitos[j].avanceEsperado = e.target.value || null; })} />
                </Campo>
              </div>
            </div>
          ))}
          <div>
            <Boton variante="secundario" onClick={() => cambiar((c) => {
              const n = c.fases[i].hitos.length + 1;
              c.fases[i].hitos.push({ codigo: `H${i + 1}.${n}`, nombre: "Nuevo hito", tipo: "Entregable", mes: c.fases[i].mesFin, avanceEsperado: null, evidencia: null });
            })}>＋ Hito</Boton>
          </div>
        </fieldset>
      ))}
      <div>
        <Boton variante="secundario" onClick={() => cambiar((c) => {
          const n = c.fases.length + 1;
          c.fases.push({ codigo: `F${n}`, nombre: "Nueva fase", objetivo: null, mesInicio: 1, mesFin: c.duracionMeses, actividades: [], hitos: [] });
        })}>＋ Fase</Boton>
      </div>
    </div>
  );
}
