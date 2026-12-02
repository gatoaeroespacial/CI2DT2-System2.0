"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { Markdown } from "@/components/markdown";
import { Boton } from "@/components/ui";
import { api, json } from "@/lib/api";
import { leerMetadatos, tituloSeccion, type Borrador, type Mensaje } from "./tipos";

const ETIQUETA_ACCION: Record<string, string> = {
  redactar_seccion: "Redactó",
  agregar_seccion: "Agregó",
  renombrar_seccion: "Renombró",
  eliminar_seccion: "Quitó",
};

/**
 * Conversación persistente con el asistente: cada turno queda guardado y, además de responder, el asistente
 * redacta o ajusta secciones del borrador (se muestran como etiquetas que llevan a la sección).
 */
export function Conversacion({
  borrador,
  seccionActiva,
  entrada,
  onEntrada,
  onIrASeccion,
}: {
  borrador: Borrador;
  seccionActiva: string | null;
  entrada: string;
  onEntrada: (texto: string) => void;
  onIrASeccion: (codigo: string) => void;
}) {
  const queryClient = useQueryClient();
  const final = useRef<HTMLDivElement>(null);
  const [enviado, setEnviado] = useState<string | null>(null);
  const [usarSeccion, setUsarSeccion] = useState(true);
  const formalizada = borrador.proyectoId !== null;
  const seccion = borrador.secciones.find((s) => s.codigoSeccion === seccionActiva);

  const enviar = useMutation({
    mutationFn: (mensaje: string) =>
      api(`/proyectos/asistente/formulaciones/${borrador.id}/conversacion`, json("POST", {
        mensaje,
        seccionEnFoco: usarSeccion && seccion ? seccion.codigoSeccion : null,
      })),
    onMutate: (mensaje) => {
      setEnviado(mensaje);
      onEntrada("");
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["formulacion", String(borrador.id)] });
    },
    onError: (e, mensaje) => {
      toast.error(e.message);
      onEntrada(mensaje);
    },
    onSettled: () => setEnviado(null),
  });

  const mensajes = borrador.mensajes;
  const ultimo = [...mensajes].reverse().find((m) => m.rol === "asistente");
  const sugerencias = ultimo && !enviar.isPending && !formalizada ? leerMetadatos(ultimo).sugerencias : [];

  useEffect(() => {
    final.current?.scrollIntoView({ block: "end" });
  }, [mensajes.length, enviado]);

  const mandar = (texto: string) => {
    const limpio = texto.trim();
    if (!limpio || enviar.isPending) return;
    enviar.mutate(limpio);
  };

  const tecla = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      mandar(entrada);
    }
  };

  return (
    <section aria-label="Conversación con el asistente" className="flex h-full min-h-0 flex-col rounded-xl border border-outline-variant bg-surface-container-lowest">
      <header className="flex items-center justify-between gap-2 border-b border-outline-variant px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-on-surface">Asistente de formulación</h2>
          <p className="text-xs text-on-surface-variant">La conversación se guarda: puedes retomarla cuando quieras.</p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        <ol className="flex flex-col gap-3">
          {mensajes.map((m) => (
            <Burbuja key={m.id} mensaje={m} borrador={borrador} onIrASeccion={onIrASeccion} />
          ))}
          {enviado && (
            <>
              <li className="ml-8 self-end rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-on-primary">{enviado}</li>
              <li className="flex items-center gap-2 text-sm text-on-surface-variant" role="status">
                <span className="inline-flex gap-1" aria-hidden>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                </span>
                El asistente está trabajando en tu propuesta…
              </li>
            </>
          )}
        </ol>
        <div ref={final} />
      </div>

      {formalizada ? (
        <div className="border-t border-outline-variant px-4 py-3 text-sm text-on-surface">
          Esta propuesta ya se formalizó.{" "}
          <Link href={`/proyectos/${borrador.proyectoId}`} className="font-semibold text-primary underline">Abrir el proyecto {borrador.codigoProyecto}</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-2 border-t border-outline-variant px-4 py-3">
          {sugerencias.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {sugerencias.map((s) => (
                <button key={s} type="button" onClick={() => mandar(s)}
                  className="min-h-9 rounded-full border border-primary/40 px-3 text-xs font-medium text-primary hover:bg-primary-fixed/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  {s}
                </button>
              ))}
            </div>
          )}
          <label htmlFor="mensaje-asistente" className="sr-only">Mensaje para el asistente</label>
          <textarea
            id="mensaje-asistente"
            rows={3}
            value={entrada}
            onChange={(e) => onEntrada(e.target.value)}
            onKeyDown={tecla}
            disabled={enviar.isPending}
            placeholder="Cuéntale tu idea, pídele que redacte una sección o que ajuste la estructura…"
            className="w-full resize-none rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {seccion ? (
              <label className="flex items-center gap-2 text-xs text-on-surface-variant">
                <input type="checkbox" checked={usarSeccion} onChange={(e) => setUsarSeccion(e.target.checked)} />
                Sobre: <span className="font-medium text-on-surface">{tituloSeccion(seccion)}</span>
              </label>
            ) : <span />}
            <Boton disabled={enviar.isPending || !entrada.trim()} onClick={() => mandar(entrada)}>
              {enviar.isPending ? "Trabajando…" : "Enviar"}
            </Boton>
          </div>
        </div>
      )}
    </section>
  );
}

function Burbuja({ mensaje, borrador, onIrASeccion }: { mensaje: Mensaje; borrador: Borrador; onIrASeccion: (codigo: string) => void }) {
  if (mensaje.rol === "usuario")
    return <li className="ml-8 self-end whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-on-primary">{mensaje.texto}</li>;
  if (mensaje.rol === "sistema")
    return <li className="self-center rounded-full bg-surface-container-low px-3 py-1 text-center text-xs text-on-surface-variant">{mensaje.texto}</li>;

  const { acciones } = leerMetadatos(mensaje);
  const activas = new Set(borrador.secciones.map((s) => s.codigoSeccion));
  return (
    <li className="mr-6 flex flex-col gap-2 rounded-2xl rounded-bl-sm bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface">
      <Markdown contenido={mensaje.texto} />
      {acciones.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Cambios en el borrador">
          {acciones.map((a, i) => (
            <li key={`${a.codigo}-${i}`}>
              {activas.has(a.codigo) ? (
                <button type="button" onClick={() => onIrASeccion(a.codigo)}
                  className="rounded-full bg-primary-fixed/50 px-2.5 py-1 text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  {ETIQUETA_ACCION[a.tipo] ?? a.tipo}: {a.titulo}
                </button>
              ) : (
                <span className="rounded-full bg-surface-container px-2.5 py-1 text-xs text-on-surface-variant">
                  {ETIQUETA_ACCION[a.tipo] ?? a.tipo}: {a.titulo}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
