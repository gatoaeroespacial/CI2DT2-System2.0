"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmacionAccion } from "@/components/confirmacion-accion";
import { BarraAvance } from "@/components/controles";
import { Markdown } from "@/components/markdown";
import { Boton, claseEntrada } from "@/components/ui";
import { api, json } from "@/lib/api";
import { progreso, redactarEnStreaming, tituloSeccion, type Borrador, type Seccion } from "./tipos";

export type Vista = { tipo: "seccion"; codigo: string } | { tipo: "cronograma" } | { tipo: "evaluar" } | { tipo: "contexto" };

const PUNTO: Record<string, string> = {
  Vacio: "bg-outline-variant",
  Generado: "bg-info",
  Modificado: "bg-primary",
  Aprobado: "bg-success",
};

/** Barra de secciones: estructura dinámica (de la plantilla, la IA o el usuario) con el estado de cada una. */
export function BarraSecciones({ borrador, vista, onVista }: { borrador: Borrador; vista: Vista; onVista: (v: Vista) => void }) {
  const queryClient = useQueryClient();
  const [nueva, setNueva] = useState<string | null>(null);
  const editable = borrador.proyectoId === null;
  const actual = vista.tipo === "seccion" ? vista.codigo : null;

  const agregar = useMutation({
    mutationFn: (titulo: string) =>
      api<{ codigo: string }>(`/proyectos/asistente/formulaciones/${borrador.id}/secciones`, json("POST", { titulo, despuesDe: actual, nivel: 1 })),
    onSuccess: async ({ codigo }) => {
      setNueva(null);
      await queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });
      onVista({ tipo: "seccion", codigo });
    },
    onError: (e) => toast.error(e.message),
  });

  const completas = borrador.secciones.filter((s) => s.contenido.trim()).length;
  const boton = (activo: boolean) =>
    `flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
      activo ? "bg-primary-fixed/50 font-semibold text-primary" : "text-on-surface hover:bg-surface-container-low"
    }`;

  return (
    <nav aria-label="Secciones de la propuesta" className="flex h-full min-h-0 flex-col rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="flex flex-col gap-2 border-b border-outline-variant px-4 py-3">
        <div className="flex items-center justify-between text-xs font-medium text-on-surface-variant">
          <span>Avance del documento</span>
          <span>{completas} de {borrador.secciones.length}</span>
        </div>
        <BarraAvance valor={progreso(borrador.secciones)} />
      </div>

      <ol className="min-h-0 flex-1 overflow-y-auto p-2">
        {borrador.secciones.map((s) => (
          <li key={s.codigoSeccion}>
            <button type="button" className={`${boton(actual === s.codigoSeccion)} ${s.nivel > 1 ? "pl-6" : ""}`}
              aria-current={actual === s.codigoSeccion ? "true" : undefined}
              onClick={() => onVista({ tipo: "seccion", codigo: s.codigoSeccion })}>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${PUNTO[s.estado] ?? PUNTO.Vacio}`} aria-hidden />
              <span className={`min-w-0 flex-1 ${s.nivel > 1 ? "text-[13px]" : ""}`}>
                {s.numero && <span className="mr-1 text-on-surface-variant">{s.numero}</span>}
                {s.tituloSeccion}
              </span>
              <span className="sr-only">{s.contenido.trim() ? "con contenido" : "vacía"}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-1 border-t border-outline-variant p-2">
        {editable && (nueva === null ? (
          <button type="button" className={boton(false)} onClick={() => setNueva("")}>＋ Agregar sección{actual ? " aquí" : ""}</button>
        ) : (
          <form className="flex gap-2 p-1" onSubmit={(e) => { e.preventDefault(); if (nueva.trim()) agregar.mutate(nueva.trim()); }}>
            <label htmlFor="nueva-seccion" className="sr-only">Título de la nueva sección</label>
            <input id="nueva-seccion" autoFocus className={claseEntrada} value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Título" />
            <Boton type="submit" disabled={agregar.isPending || !nueva.trim()}>OK</Boton>
          </form>
        ))}
        <button type="button" className={boton(vista.tipo === "cronograma")} onClick={() => onVista({ tipo: "cronograma" })}>
          🗓 Cronograma base{borrador.cronogramaPropuestoJson ? " ✓" : ""}
        </button>
        <button type="button" className={boton(vista.tipo === "evaluar")} onClick={() => onVista({ tipo: "evaluar" })}>
          🎯 Evaluar frente a la convocatoria
        </button>
        <button type="button" className={boton(vista.tipo === "contexto")} onClick={() => onVista({ tipo: "contexto" })}>
          ⚙ Datos, convocatoria y plantilla
        </button>
      </div>
    </nav>
  );
}

/** Editor de una sección: guía de la plantilla, contenido en Markdown, redacción con IA y ajustes de estructura. */
export function EditorSeccion({
  borrador,
  seccion,
  onPedirAlAsistente,
  onSeccionEliminada,
}: {
  borrador: Borrador;
  seccion: Seccion;
  onPedirAlAsistente: (texto: string) => void;
  onSeccionEliminada: () => void;
}) {
  const queryClient = useQueryClient();
  const editable = borrador.proyectoId === null;
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(seccion.contenido);
  const [renombrando, setRenombrando] = useState<string | null>(null);
  const [instrucciones, setInstrucciones] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });
  const base = `/proyectos/asistente/formulaciones/${borrador.id}/secciones/${seccion.codigoSeccion}`;

  const guardar = useMutation({
    mutationFn: ({ contenido, estado }: { contenido: string; estado?: string }) =>
      api(`/proyectos/asistente/borradores/${borrador.id}/secciones/${seccion.codigoSeccion}`, json("PUT", { contenido, estado: estado ?? null })),
    onSuccess: async () => {
      setEditando(false);
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const redactar = useMutation({
    mutationFn: async () => {
      setStreaming("");
      const contenido = await redactarEnStreaming(borrador.id, seccion.codigoSeccion, instrucciones.trim() || null, setStreaming);
      if (!contenido.trim()) throw new Error("El asistente no devolvió texto.");
      await api(`/proyectos/asistente/borradores/${borrador.id}/secciones/${seccion.codigoSeccion}`, json("PUT", { contenido, estado: "Generado" }));
    },
    onSuccess: async () => {
      setInstrucciones("");
      toast.success("Sección redactada: revísala y ajústala a tu gusto");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
    onSettled: () => setStreaming(null),
  });

  const renombrar = useMutation({
    mutationFn: (titulo: string) => api(base, json("PATCH", { titulo })),
    onSuccess: async () => {
      setRenombrando(null);
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const eliminar = useMutation({
    mutationFn: () => api(base, { method: "DELETE" }),
    onSuccess: async () => {
      onSeccionEliminada();
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const mover = useMutation({
    mutationFn: (delta: number) => {
      const codigos = borrador.secciones.map((s) => s.codigoSeccion);
      const i = codigos.indexOf(seccion.codigoSeccion);
      const j = i + delta;
      if (j < 0 || j >= codigos.length) return Promise.resolve();
      [codigos[i], codigos[j]] = [codigos[j], codigos[i]];
      return api(`/proyectos/asistente/formulaciones/${borrador.id}/secciones/orden`, json("PUT", { codigos }));
    },
    onSuccess: refrescar,
    onError: (e) => toast.error(e.message),
  });

  const contenido = streaming ?? seccion.contenido;
  const ocupado = redactar.isPending || guardar.isPending;

  return (
    <article className="flex h-full min-h-0 flex-col rounded-xl border border-outline-variant bg-surface-container-lowest">
      <header className="flex flex-col gap-2 border-b border-outline-variant px-5 py-4">
        {renombrando === null ? (
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-lg font-semibold text-on-surface">{tituloSeccion(seccion)}</h2>
            {editable && (
              <div className="flex flex-wrap gap-1 text-xs">
                <button type="button" className="min-h-9 rounded-lg px-2 text-on-surface-variant hover:bg-surface-container-low" onClick={() => mover.mutate(-1)} aria-label="Subir sección">↑</button>
                <button type="button" className="min-h-9 rounded-lg px-2 text-on-surface-variant hover:bg-surface-container-low" onClick={() => mover.mutate(1)} aria-label="Bajar sección">↓</button>
                <button type="button" className="min-h-9 rounded-lg px-2 font-medium text-primary hover:bg-surface-container-low" onClick={() => setRenombrando(seccion.tituloSeccion)}>Renombrar</button>
                <ConfirmacionAccion etiqueta="Quitar" titulo={`Quitar la sección "${seccion.tituloSeccion}"`}
                  descripcion={seccion.contenido.trim() ? "La sección tiene contenido redactado y dejará de aparecer en el documento." : "La sección dejará de aparecer en el documento."}
                  textoConfirmar="Sí, quitar" onConfirmar={() => eliminar.mutate()} />
              </div>
            )}
          </div>
        ) : (
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (renombrando.trim()) renombrar.mutate(renombrando.trim()); }}>
            <label htmlFor="titulo-seccion" className="sr-only">Título de la sección</label>
            <input id="titulo-seccion" autoFocus className={claseEntrada} value={renombrando} onChange={(e) => setRenombrando(e.target.value)} />
            <Boton type="submit" disabled={renombrar.isPending}>Guardar</Boton>
            <Boton variante="secundario" onClick={() => setRenombrando(null)}>Cancelar</Boton>
          </form>
        )}
        <p className="text-xs text-on-surface-variant">
          {seccion.contenido.trim() ? `${seccion.conteoPalabras} palabras · ${seccion.estado === "Generado" ? "redactada por la IA" : "editada"}` : "Sin redactar"}
        </p>
        {seccion.guia && (
          <details className="rounded-lg bg-surface-container-low px-3 py-2 text-sm" open={!seccion.contenido.trim()}>
            <summary className="cursor-pointer font-medium text-on-surface">Qué debe contener (guía de la plantilla)</summary>
            <p className="mt-1 whitespace-pre-wrap text-on-surface-variant">{seccion.guia}</p>
          </details>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {editando ? (
          <>
            <label htmlFor="contenido-seccion" className="sr-only">Contenido de la sección</label>
            <textarea id="contenido-seccion" value={texto} onChange={(e) => setTexto(e.target.value)} rows={22}
              className="h-full min-h-96 w-full rounded-lg border border-outline-variant bg-surface-container-lowest p-3 font-mono text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <p className="mt-1 text-xs text-on-surface-variant">Formato Markdown: **negrita**, listas con -, tablas con | columnas |.</p>
          </>
        ) : contenido.trim() ? (
          <div className="text-sm leading-relaxed text-on-surface">
            <Markdown contenido={contenido} />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-on-surface-variant">
            <p>Esta sección está vacía.</p>
            <p>Pídele al asistente que la redacte, escríbela tú o usa &quot;Redactar con IA&quot;.</p>
          </div>
        )}
      </div>

      {editable && (
        <footer className="flex flex-col gap-2 border-t border-outline-variant px-5 py-3">
          {editando ? (
            <div className="flex gap-2">
              <Boton disabled={guardar.isPending} onClick={() => guardar.mutate({ contenido: texto, estado: texto.trim() ? "Modificado" : "Vacio" })}>
                {guardar.isPending ? "Guardando…" : "Guardar"}
              </Boton>
              <Boton variante="secundario" onClick={() => { setEditando(false); setTexto(seccion.contenido); }}>Cancelar</Boton>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="instrucciones-ia" className="sr-only">Indicaciones para la IA</label>
                <input id="instrucciones-ia" className={claseEntrada} value={instrucciones} onChange={(e) => setInstrucciones(e.target.value)}
                  placeholder="Indicaciones opcionales (enfoque, extensión, datos a incluir)…" disabled={ocupado} />
                <Boton disabled={ocupado} onClick={() => redactar.mutate()} className="shrink-0">
                  {redactar.isPending ? "Redactando…" : seccion.contenido.trim() ? "Reescribir con IA" : "Redactar con IA"}
                </Boton>
              </div>
              <div className="flex flex-wrap gap-2">
                <Boton variante="secundario" disabled={ocupado} onClick={() => { setTexto(seccion.contenido); setEditando(true); }}>Editar texto</Boton>
                <Boton variante="secundario" disabled={ocupado}
                  onClick={() => onPedirAlAsistente(seccion.contenido.trim() ? `Mejora la sección "${seccion.tituloSeccion}": ` : `Redacta la sección "${seccion.tituloSeccion}" con lo que hemos hablado.`)}>
                  Pedírselo al asistente
                </Boton>
              </div>
            </>
          )}
        </footer>
      )}
    </article>
  );
}
