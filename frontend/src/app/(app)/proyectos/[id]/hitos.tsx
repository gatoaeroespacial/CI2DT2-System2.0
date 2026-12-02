"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { BarraAvance, ErrorFormulario } from "@/components/controles";
import { Boton, Campo, Cargando, claseEntrada, EstadoError, EstadoVacio } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { useCatalogos } from "@/lib/consultas";
import { aFechaInput, fechaCorta, fechaHora } from "@/lib/formato";
import type { ProyectoDetalle } from "./tipos";

type Hito = {
  id: number;
  tipoHitoId: number;
  tipoHito: string;
  titulo: string;
  fechaLimite: string;
  alertarDias: number | null;
  responsableId: number | null;
  responsable: string | null;
  estado: string;
  fechaCompletado: string | null;
  avancesVinculados: number;
  /** Progreso del hito: el avance validado más alto (100 si está completado). */
  porcentajeAvance: number;
  /** Tiene un avance al 100 % validado por el Coordinador o el Director. */
  listoParaCompletar: boolean;
  reprogramaciones: { fecha: string; usuario: string | null; fechaAnterior: string | null; fechaNueva: string | null; justificacion: string | null }[];
};

type Integrante = { usuarioId: number; nombre: string; rolEnProyecto: string; vigente: boolean };
type AvanceOpcion = { id: number; titulo: string; hitoId: number | null; porcentajeAvance: number | null; estadoValidacion: string | null };

const coloresEstado: Record<string, string> = {
  Pendiente: "bg-outline",
  "En curso": "bg-info",
  Completado: "bg-success",
  Vencido: "bg-error",
};

/** HU-17: hitos del cronograma ordenados por fecha, en lista y línea de tiempo. */
export function Hitos({ proyecto, puedeGestionar }: { proyecto: ProyectoDetalle; puedeGestionar: boolean }) {
  const queryClient = useQueryClient();
  const usuarioId = useAuth((s) => s.usuario?.id);
  const [edicion, setEdicion] = useState<Hito | "nuevo" | null>(null);
  const [completando, setCompletando] = useState<Hito | null>(null);
  const hitos = useQuery({ queryKey: ["hitos", proyecto.id], queryFn: () => api<Hito[]>(`/proyectos/${proyecto.id}/hitos`) });
  const refrescar = async () => {
    await queryClient.invalidateQueries({ queryKey: ["hitos", proyecto.id] });
    await queryClient.invalidateQueries({ queryKey: ["proyecto", String(proyecto.id)] });
  };

  const cronogramaBase = useQuery({
    queryKey: ["cronograma-base", proyecto.id],
    queryFn: () => api<{ disponible: boolean; aplicado: boolean; borradorId: number | null; cronograma: { fases: { hitos: unknown[] }[] } | null }>(
      `/proyectos/${proyecto.id}/cronograma-base`),
  });
  const aplicarBase = useMutation({
    mutationFn: () => api<{ hitosCreados: number; advertencias: string[] }>(`/proyectos/${proyecto.id}/cronograma-base/aplicar`, { method: "POST" }),
    onSuccess: async (r) => {
      toast.success(`Se crearon ${r.hitosCreados} hitos desde el cronograma base`);
      r.advertencias.forEach((a) => toast.warning(a));
      await queryClient.invalidateQueries({ queryKey: ["cronograma-base", proyecto.id] });
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  const iniciar = useMutation({
    mutationFn: (h: Hito) => api(`/hitos/${h.id}/iniciar`, { method: "POST" }),
    onSuccess: async () => {
      toast.success("Hito marcado en curso");
      await refrescar();
    },
    onError: (e) => toast.error(e.message),
  });

  if (hitos.isPending) return <Cargando />;
  if (hitos.isError) return <EstadoError mensaje={hitos.error.message} onReintentar={() => hitos.refetch()} />;

  const sinCronograma = proyecto.estadoId < 5 || proyecto.estadoId === 8;

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
      {cronogramaBase.data?.disponible && !cronogramaBase.data.aplicado && (
        <div className="flex flex-col gap-2 rounded-lg border border-primary/30 bg-primary-fixed/20 p-4 text-sm text-on-surface sm:flex-row sm:items-center sm:justify-between">
          <p>
            La propuesta tiene un <strong>cronograma base</strong> preparado con el asistente de IA
            ({cronogramaBase.data.cronograma?.fases.reduce((n, f) => n + f.hitos.length, 0) ?? 0} hitos).{" "}
            {sinCronograma
              ? "Cuando el Director registre la aprobación, sus hitos se podrán crear aquí automáticamente."
              : "Puedes crear sus hitos en el cronograma oficial, con fechas desde el inicio del proyecto, y luego ajustarlos."}
          </p>
          {!sinCronograma && puedeGestionar && (
            <Boton className="shrink-0" disabled={aplicarBase.isPending} onClick={() => aplicarBase.mutate()}>
              {aplicarBase.isPending ? "Creando hitos…" : "Crear hitos desde el cronograma base"}
            </Boton>
          )}
        </div>
      )}
      {hitos.data.length === 0 ? (
        <EstadoVacio titulo="El proyecto no tiene hitos registrados"
          descripcion={sinCronograma ? "El cronograma se crea cuando el Director registra la aprobación del proyecto." : undefined} />
      ) : (
        <>
        <p className="text-sm text-on-surface">
          <strong>{hitos.data.filter((h) => h.estado === "Completado").length} de {hitos.data.length}</strong> hitos completados.
          El avance del proyecto se calcula con los hitos completados; el de cada hito, con sus avances validados.
        </p>
        <ol className="relative flex flex-col gap-4 border-l-2 border-outline-variant pl-6" aria-label="Línea de tiempo de hitos">
          {hitos.data.map((h) => {
            const esResponsable = h.responsableId === usuarioId;
            const activo = h.estado !== "Completado";
            return (
              <li key={h.id} className="relative">
                <span className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full ${coloresEstado[h.estado] ?? "bg-outline"}`} aria-hidden />
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-on-surface">{h.titulo}</p>
                    <p className="text-xs text-on-surface-variant">
                      {fechaCorta(h.fechaLimite)} · {h.tipoHito} · {h.estado}
                      {h.responsable ? ` · Responsable: ${h.responsable}` : ""}
                      {h.fechaCompletado ? ` · Completado el ${fechaCorta(h.fechaCompletado)}` : ""}
                      {h.avancesVinculados > 0 ? ` · ${h.avancesVinculados} avance(s) de evidencia` : ""}
                      {` · Alerta ${h.alertarDias ?? 7} días antes`}
                    </p>
                    <div className="mt-1.5 max-w-xs">
                      <BarraAvance valor={h.porcentajeAvance} />
                    </div>
                    {h.reprogramaciones.length > 0 && (
                      <details className="mt-1 text-xs text-on-surface">
                        <summary className="cursor-pointer text-on-surface-variant">Reprogramado {h.reprogramaciones.length} vez(es)</summary>
                        <ul className="mt-1 flex flex-col gap-1 border-l-2 border-outline-variant pl-3">
                          {h.reprogramaciones.map((r) => (
                            <li key={r.fecha}>
                              {fechaHora(r.fecha)}: del {r.fechaAnterior ? fechaCorta(r.fechaAnterior) : "—"} al{" "}
                              {r.fechaNueva ? fechaCorta(r.fechaNueva) : "—"}
                              {r.usuario ? ` · ${r.usuario}` : ""}
                              {r.justificacion ? ` · ${r.justificacion}` : ""}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  {activo && (
                    <div className="flex flex-wrap gap-2 text-sm">
                      {h.estado === "Pendiente" && (esResponsable || puedeGestionar) && (
                        <button type="button" className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-primary hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" onClick={() => iniciar.mutate(h)}>Marcar en curso</button>
                      )}
                      {(esResponsable || puedeGestionar) && (h.listoParaCompletar ? (
                        <button type="button" className="text-primary hover:underline" onClick={() => setCompletando(h)}>Completar</button>
                      ) : (
                        <span className="inline-flex items-center text-xs text-on-surface-variant">
                          Para completarlo necesita un avance al 100 % validado
                        </span>
                      ))}
                      {puedeGestionar && (
                        <button type="button" className="text-on-surface hover:underline" onClick={() => setEdicion(h)}>Editar / reprogramar</button>
                      )}
                    </div>
                  )}
                </div>
                {completando?.id === h.id && (
                  <Completar proyectoId={proyecto.id} hito={h} onTerminar={async () => { setCompletando(null); await refrescar(); }} />
                )}
              </li>
            );
          })}
        </ol>
        </>
      )}
      {puedeGestionar && (edicion === null
        ? <div><Boton onClick={() => setEdicion("nuevo")}>Agregar hito</Boton></div>
        : <FormularioHito key={edicion === "nuevo" ? "nuevo" : edicion.id} proyecto={proyecto} hito={edicion === "nuevo" ? null : edicion}
            onTerminar={async () => { setEdicion(null); await refrescar(); }} />)}
    </section>
  );
}

function Completar({ proyectoId, hito, onTerminar }: { proyectoId: number; hito: Hito; onTerminar: () => void }) {
  const [avanceId, setAvanceId] = useState("");
  const avances = useQuery({ queryKey: ["avances", proyectoId], queryFn: () => api<AvanceOpcion[]>(`/proyectos/${proyectoId}/avances`) });
  // Solo sirven de evidencia los avances de este hito al 100 % y validados.
  const evidencias = (avances.data ?? []).filter((a) => a.hitoId === hito.id && (a.porcentajeAvance ?? 0) >= 100 && a.estadoValidacion === "Validado");
  const completar = useMutation({
    mutationFn: () => api(`/hitos/${hito.id}/completar`, json("POST", { avanceId: avanceId === "" ? null : Number(avanceId) })),
    onSuccess: () => {
      toast.success("Hito completado");
      onTerminar();
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="mt-2 flex flex-wrap items-end gap-2 rounded-md bg-surface-container-low p-3">
      <Campo id={`evidencia-${hito.id}`} etiqueta="Avance de evidencia (100 % y validado)">
        <select id={`evidencia-${hito.id}`} className={claseEntrada} value={avanceId} onChange={(e) => setAvanceId(e.target.value)}>
          <option value="">El más reciente</option>
          {evidencias.map((a) => <option key={a.id} value={a.id}>{a.titulo} ({a.porcentajeAvance ?? 0} %)</option>)}
        </select>
      </Campo>
      <Boton disabled={completar.isPending} onClick={() => completar.mutate()}>Confirmar</Boton>
      <Boton variante="secundario" onClick={onTerminar}>Cancelar</Boton>
    </div>
  );
}

function FormularioHito({ proyecto, hito, onTerminar }: { proyecto: ProyectoDetalle; hito: Hito | null; onTerminar: () => void }) {
  const catalogos = useCatalogos();
  const integrantes = useQuery({
    queryKey: ["proyecto-integrantes", String(proyecto.id)],
    queryFn: () => api<Integrante[]>(`/proyectos/${proyecto.id}/integrantes`),
  });
  const [datos, setDatos] = useState({
    tipoHitoId: hito ? String(hito.tipoHitoId) : "",
    titulo: hito?.titulo ?? "",
    fechaLimite: hito ? aFechaInput(hito.fechaLimite) : "",
    responsableId: hito?.responsableId ? String(hito.responsableId) : "",
    alertarDias: String(hito?.alertarDias ?? 7),
    justificacion: "",
  });
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);
  const cambiar = (campo: keyof typeof datos) => (e: { target: { value: string } }) => setDatos((d) => ({ ...d, [campo]: e.target.value }));
  const reprograma = hito !== null && datos.fechaLimite !== aFechaInput(hito.fechaLimite);
  const fueraVigencia = datos.fechaLimite !== "" && (
    (proyecto.fechaInicio && datos.fechaLimite < aFechaInput(proyecto.fechaInicio)) || (proyecto.fechaFin && datos.fechaLimite > aFechaInput(proyecto.fechaFin)));

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    const dias = Number(datos.alertarDias);
    if (!datos.tipoHitoId || !datos.titulo.trim() || !datos.fechaLimite || !datos.responsableId)
      return setError("Complete el tipo, el título, la fecha límite y el responsable.");
    if (!(dias >= 1 && dias <= 60)) return setError("Los días de anticipación de la alerta deben estar entre 1 y 60.");
    if (reprograma && !datos.justificacion.trim()) return setError("Para cambiar la fecha límite escriba la justificación.");
    setGuardando(true);
    try {
      const cuerpo = {
        tipoHitoId: Number(datos.tipoHitoId),
        titulo: datos.titulo.trim(),
        fechaLimite: datos.fechaLimite,
        responsableId: Number(datos.responsableId),
        alertarDias: dias,
        justificacion: datos.justificacion.trim() || null,
      };
      const respuesta = await api<{ id: number; advertencia: string | null }>(
        hito ? `/hitos/${hito.id}` : `/proyectos/${proyecto.id}/hitos`, json(hito ? "PUT" : "POST", cuerpo));
      toast.success(hito ? "Hito actualizado" : "Hito agregado");
      if (respuesta?.advertencia) toast.warning(respuesta.advertencia);
      onTerminar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-3 border-t border-outline-variant pt-4">
      <h3 className="text-sm font-semibold text-on-surface">{hito ? "Editar o reprogramar hito" : "Nuevo hito"}</h3>
      <ErrorFormulario mensaje={error} />
      <div className="grid gap-3 md:grid-cols-3">
        <Campo id="titulo-hito" etiqueta="Título" obligatorio>
          <input id="titulo-hito" className={claseEntrada} value={datos.titulo} onChange={cambiar("titulo")} />
        </Campo>
        <Campo id="tipoHitoId" etiqueta="Tipo" obligatorio>
          <select id="tipoHitoId" className={claseEntrada} value={datos.tipoHitoId} onChange={cambiar("tipoHitoId")}>
            <option value="">Seleccione…</option>
            {catalogos.data?.tiposHito.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </Campo>
        <Campo id="fechaLimite" etiqueta="Fecha límite" obligatorio>
          <input id="fechaLimite" type="date" className={claseEntrada} value={datos.fechaLimite} onChange={cambiar("fechaLimite")} />
        </Campo>
        <Campo id="responsableId" etiqueta="Responsable (integrante vigente)" obligatorio>
          <select id="responsableId" className={claseEntrada} value={datos.responsableId} onChange={cambiar("responsableId")}>
            <option value="">Seleccione…</option>
            {integrantes.data?.filter((i) => i.vigente).map((i) => (
              <option key={i.usuarioId} value={i.usuarioId}>{i.nombre} ({i.rolEnProyecto})</option>
            ))}
          </select>
        </Campo>
        <Campo id="alertarDias" etiqueta="Días de anticipación de la alerta (1 a 60)">
          <input id="alertarDias" type="number" min={1} max={60} className={claseEntrada} value={datos.alertarDias} onChange={cambiar("alertarDias")} />
        </Campo>
        {reprograma && (
          <Campo id="justificacion" etiqueta="Justificación de la reprogramación" obligatorio>
            <input id="justificacion" className={claseEntrada} value={datos.justificacion} onChange={cambiar("justificacion")} />
          </Campo>
        )}
      </div>
      {fueraVigencia && <p role="status" className="rounded-lg bg-warning-container px-3 py-2 text-sm text-on-warning-container">La fecha límite queda fuera de la vigencia del proyecto.</p>}
      <div className="flex gap-3">
        <Boton type="submit" disabled={guardando}>Guardar hito</Boton>
        <Boton variante="secundario" onClick={onTerminar}>Cancelar</Boton>
      </div>
    </form>
  );
}
