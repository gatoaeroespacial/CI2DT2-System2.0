"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Boton, Cargando, Encabezado, EstadoError, EstadoVacio } from "@/components/ui";
import { api } from "@/lib/api";
import type { Pagina } from "@/lib/consultas";
import { fechaHora } from "@/lib/formato";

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

/** HU-22: centro de notificaciones. Al abrir una notificación se navega al recurso y queda leída. */
export default function Notificaciones() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const [pagina, setPagina] = useState(1);
  const bandeja = useQuery({
    queryKey: ["notificaciones", soloNoLeidas, pagina],
    queryFn: () => api<Bandeja>(`/notificaciones/mias?soloNoLeidas=${soloNoLeidas}&pagina=${pagina}`),
    placeholderData: keepPreviousData,
  });
  const refrescar = () => {
    queryClient.invalidateQueries({ queryKey: ["notificaciones"] });
    queryClient.invalidateQueries({ queryKey: ["no-leidas"] });
  };

  const leer = useMutation({
    mutationFn: (id: number) => api(`/notificaciones/${id}/leer`, { method: "POST" }),
    onSuccess: () => {
      toast.success("La notificación quedó marcada como leída");
      refrescar();
    },
    onError: (e) => toast.error(e.message),
  });
  const leerTodas = useMutation({
    mutationFn: () => api("/notificaciones/leer-todas", { method: "POST" }),
    onSuccess: () => {
      toast.success("Todas las notificaciones quedaron leídas");
      refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const abrir = (n: Notificacion) => {
    const navegar = () => {
      if (n.ruta) router.push(n.ruta);
    };
    if (n.leida) {
      navegar();
      return;
    }
    leer.mutate(n.id, { onSuccess: navegar });
  };

  const datos = bandeja.data;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.pagina.total / datos.pagina.tamanoPagina)) : 1;

  return (
    <>
      <Encabezado titulo="Notificaciones" descripcion="Revisa los avisos y abre cada uno para consultar el proyecto o la tarea relacionada.">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-on-surface">
            <input className="h-5 w-5 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" type="checkbox" checked={soloNoLeidas} onChange={(e) => { setSoloNoLeidas(e.target.checked); setPagina(1); }} />
            Solo no leídas
          </label>
          <Boton variante="secundario" disabled={!datos?.noLeidas || leerTodas.isPending} onClick={() => leerTodas.mutate()}>
            Marcar todas como leídas
          </Boton>
        </div>
      </Encabezado>
      {bandeja.isPending ? (
        <Cargando />
      ) : bandeja.isError ? (
        <EstadoError mensaje={bandeja.error.message} onReintentar={() => bandeja.refetch()} />
      ) : datos!.pagina.items.length === 0 ? (
        <EstadoVacio
          titulo={soloNoLeidas ? "No tiene notificaciones sin leer" : "No tiene notificaciones"}
          descripcion={soloNoLeidas ? "Cuando llegue un aviso nuevo, aparecerá aquí." : "Los avisos sobre proyectos y tareas aparecerán aquí."}
        />
      ) : (
        <>
          <p role="status" className="mb-3 text-sm font-medium text-on-surface-variant">{datos!.noLeidas} notificaciones sin leer</p>
          <ul className="flex flex-col gap-2">
            {datos!.pagina.items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => abrir(n)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${n.leida ? "border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low" : "border-info/40 bg-info-container/30 hover:bg-info-container/50"}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className={`text-sm ${n.leida ? "font-medium text-on-surface" : "font-semibold text-on-surface"}`}>{n.titulo}</span>
                    <span className="text-sm text-on-surface-variant">{fechaHora(n.fecha)}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">{n.mensaje}</p>
                  <span className={`mt-3 inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${n.leida ? "bg-surface-container text-on-surface-variant" : "bg-info-container text-on-info-container"}`}>
                    {n.leida ? "Leída" : "Sin leer"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <nav aria-label="Paginación" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <span>Página {datos!.pagina.paginaActual} de {totalPaginas}</span>
            <div className="flex gap-2">
              <Boton variante="secundario" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>Anterior</Boton>
              <Boton variante="secundario" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>Siguiente</Boton>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
