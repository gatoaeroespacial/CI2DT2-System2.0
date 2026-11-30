"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Pagina } from "@/lib/consultas";
import { fechaHora } from "@/lib/formato";
import { Boton, Cargando, EstadoError, EstadoVacio } from "./ui";

type Notificacion = {
  id: number;
  tipo: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  fecha: string;
  ruta: string | null;
};

type Bandeja = { pagina: Pagina<Notificacion>; noLeidas: number };

/** HU-22: campana con acceso a la bandeja completa, filtros y acciones. */
export function CentroNotificaciones({ ruta }: { ruta: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const contenedorRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const [pagina, setPagina] = useState(1);

  const conteo = useQuery({
    queryKey: ["no-leidas", ruta],
    queryFn: () => api<{ noLeidas: number }>("/notificaciones/no-leidas"),
  });
  const bandeja = useQuery({
    queryKey: ["notificaciones", soloNoLeidas, pagina],
    queryFn: () => api<Bandeja>(`/notificaciones/mias?soloNoLeidas=${soloNoLeidas}&pagina=${pagina}`),
    enabled: abierto,
    placeholderData: keepPreviousData,
  });
  const refrescar = () => {
    void queryClient.invalidateQueries({ queryKey: ["notificaciones"] });
    void queryClient.invalidateQueries({ queryKey: ["no-leidas"] });
  };

  const marcarLeida = useMutation({
    mutationFn: (id: number) => api(`/notificaciones/${id}/leer`, { method: "POST" }),
    onSuccess: () => {
      toast.success("La notificación quedó marcada como leída");
      refrescar();
    },
    onError: (error) => toast.error(error.message),
  });
  const marcarTodas = useMutation({
    mutationFn: () => api("/notificaciones/leer-todas", { method: "POST" }),
    onSuccess: () => {
      toast.success("Todas las notificaciones quedaron leídas");
      refrescar();
    },
    onError: (error) => toast.error(error.message),
  });

  useEffect(() => {
    if (!abierto) return;

    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };
    const manejarClicFuera = (evento: PointerEvent) => {
      if (evento.target instanceof Node && !contenedorRef.current?.contains(evento.target)) {
        setAbierto(false);
      }
    };

    document.addEventListener("keydown", manejarTecla);
    document.addEventListener("pointerdown", manejarClicFuera);
    return () => {
      document.removeEventListener("keydown", manejarTecla);
      document.removeEventListener("pointerdown", manejarClicFuera);
    };
  }, [abierto]);

  const notificaciones = bandeja.data;
  const noLeidas = conteo.data?.noLeidas ?? notificaciones?.noLeidas ?? 0;
  const totalPaginas = notificaciones
    ? Math.max(1, Math.ceil(notificaciones.pagina.total / notificaciones.pagina.tamanoPagina))
    : 1;

  const abrirNotificacion = (notificacion: Notificacion) => {
    const navegar = () => {
      setAbierto(false);
      if (notificacion.ruta) router.push(notificacion.ruta);
    };
    if (notificacion.leida) {
      navegar();
      return;
    }
    marcarLeida.mutate(notificacion.id, { onSuccess: navegar });
  };

  return (
    <div
      ref={contenedorRef}
      className="relative"
      onBlur={(evento) => {
        const destino = evento.relatedTarget;
        if (!(destino instanceof Node) || !evento.currentTarget.contains(destino)) setAbierto(false);
      }}
    >
      <button
        ref={botonRef}
        type="button"
        aria-label={`Notificaciones: ${noLeidas} sin leer`}
        aria-expanded={abierto}
        aria-controls="panel-notificaciones"
        onClick={() => setAbierto((actual) => !actual)}
        className="relative flex h-11 min-w-11 items-center justify-center rounded-lg bg-surface-container-low px-2 text-primary transition hover:bg-primary-fixed/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {noLeidas > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full border-2 border-surface-container-lowest bg-error px-1 text-center text-xs font-semibold text-on-error">
            {noLeidas > 99 ? "99+" : noLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => {
              setAbierto(false);
              botonRef.current?.focus();
            }}
            className="fixed inset-0 z-[45] cursor-default bg-on-surface/30 md:hidden"
          />
          <section
            id="panel-notificaciones"
            aria-label="Centro de notificaciones"
            className="fixed inset-x-3 bottom-3 top-20 z-50 mx-auto flex max-h-none w-auto max-w-lg flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-xl shadow-on-surface/15 md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:top-full md:mt-2 md:max-h-[min(75vh,42rem)] md:w-[min(92vw,28rem)] md:max-w-[calc(100vw-2rem)]"
          >
            <div className="border-b border-outline-variant/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">Notificaciones</h2>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {noLeidas} {noLeidas === 1 ? "aviso sin leer" : "avisos sin leer"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Cerrar notificaciones"
                  onClick={() => {
                    setAbierto(false);
                    botonRef.current?.focus();
                  }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              {noLeidas > 0 && (
                <Boton
                  variante="secundario"
                  className="mt-3 w-full px-3 text-sm md:w-auto"
                  disabled={marcarTodas.isPending}
                  onClick={() => marcarTodas.mutate()}
                >
                  Marcar todas como leídas
                </Boton>
              )}
              <label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-medium text-on-surface">
                <input
                  className="h-5 w-5 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="checkbox"
                  checked={soloNoLeidas}
                  onChange={(evento) => {
                    setSoloNoLeidas(evento.target.checked);
                    setPagina(1);
                  }}
                />
                Mostrar solo avisos sin leer
              </label>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {bandeja.isPending ? (
                <Cargando texto="Cargando notificaciones…" />
              ) : bandeja.isError ? (
                <EstadoError mensaje={bandeja.error.message} onReintentar={() => bandeja.refetch()} />
              ) : notificaciones?.pagina.items.length === 0 ? (
                <EstadoVacio
                  titulo={soloNoLeidas ? "No tienes avisos sin leer" : "Todavía no tienes notificaciones"}
                  descripcion={soloNoLeidas ? "Cuando llegue un aviso nuevo, aparecerá aquí." : "Los avisos sobre tus proyectos, programas, convocatorias y tareas aparecerán aquí."}
                />
              ) : (
                <>
                  <p role="status" aria-live="polite" className="mb-3 text-sm font-medium text-on-surface-variant">
                    {notificaciones?.pagina.total} {notificaciones?.pagina.total === 1 ? "aviso" : "avisos"}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {notificaciones?.pagina.items.map((notificacion) => (
                      <li key={notificacion.id}>
                        <button
                          type="button"
                          disabled={marcarLeida.isPending}
                          onClick={() => abrirNotificacion(notificacion)}
                          className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-70 ${notificacion.leida ? "border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low" : "border-info/40 bg-info-container/30 hover:bg-info-container/50"}`}
                        >
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className={`text-sm ${notificacion.leida ? "font-medium" : "font-semibold"} text-on-surface`}>
                              {notificacion.titulo}
                            </span>
                            <time dateTime={notificacion.fecha} className="text-xs text-on-surface-variant">
                              {fechaHora(notificacion.fecha)}
                            </time>
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-on-surface-variant">{notificacion.mensaje}</span>
                          <span className={`mt-3 inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${notificacion.leida ? "bg-surface-container text-on-surface-variant" : "bg-info-container text-on-info-container"}`}>
                            {notificacion.leida ? "Leída" : "Sin leer"}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {notificaciones && notificaciones.pagina.total > 0 && (
              <nav aria-label="Paginación de notificaciones" className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/50 p-3 text-sm text-on-surface-variant">
                <span>Página {notificaciones.pagina.paginaActual} de {totalPaginas}</span>
                <div className="flex gap-2">
                  <Boton variante="secundario" disabled={pagina <= 1} onClick={() => setPagina((actual) => actual - 1)}>
                    Anterior
                  </Boton>
                  <Boton variante="secundario" disabled={pagina >= totalPaginas} onClick={() => setPagina((actual) => actual + 1)}>
                    Siguiente
                  </Boton>
                </div>
              </nav>
            )}
          </section>
        </>
      )}
    </div>
  );
}
