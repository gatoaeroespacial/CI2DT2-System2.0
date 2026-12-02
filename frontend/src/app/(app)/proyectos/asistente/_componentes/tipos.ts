import type { OpcionAutocompletar } from "@/components/controles";
import { api, renovarSesion } from "@/lib/api";
import type { Pagina } from "@/lib/consultas";
import { useAuth } from "@/lib/auth-store";

export const RUTA = "/proyectos/asistente";

export type SeccionPlantilla = { numero: string | null; titulo: string; nivel: number; guia: string | null };

export type PlantillaItem = {
  id: number;
  nombre: string;
  descripcion: string | null;
  convocatoriaId: number | null;
  convocatoria: string | null;
  nombreArchivo: string | null;
  totalSecciones: number;
  creadoEn: string;
};

export type PlantillaDetalle = Omit<PlantillaItem, "totalSecciones" | "creadoEn"> & { secciones: SeccionPlantilla[] };

export type BorradorResumen = {
  id: number;
  tituloTentativo: string;
  lineaInvestigacion: string | null;
  convocatoriaNombre: string | null;
  estadoAvance: string;
  seccionesCompletadas: number;
  totalSecciones: number;
  creadoEn: string;
  actualizadoEn: string | null;
  proyectoId: number | null;
  plantilla: string | null;
};

export type Seccion = {
  id: number;
  codigoSeccion: string;
  tituloSeccion: string;
  contenido: string;
  orden: number;
  estado: string;
  observacionesIA: string | null;
  conteoPalabras: number;
  numero: string | null;
  nivel: number;
  guia: string | null;
};

export type AccionAplicada = { tipo: string; codigo: string; titulo: string };

export type Mensaje = {
  id: number;
  rol: "usuario" | "asistente" | "sistema";
  texto: string;
  tipoMensaje: string;
  seccionDestino: string | null;
  metadatosJson: string | null;
  fechaUtc: string;
};

export type Borrador = {
  id: number;
  usuarioId: number;
  tituloTentativo: string;
  programaId: number | null;
  nombrePrograma: string | null;
  lineaInvestigacion: string | null;
  convocatoriaNombre: string | null;
  convocatoriaMetadataJson: string | null;
  estadoAvance: string;
  creadoEn: string;
  actualizadoEn: string | null;
  secciones: Seccion[];
  mensajes: Mensaje[];
  ideaCentral: string | null;
  convocatoriaId: number | null;
  plantillaId: number | null;
  plantilla: string | null;
  tieneTdr: boolean;
  cronogramaPropuestoJson: string | null;
  proyectoId: number | null;
  codigoProyecto: string | null;
};

export type Hito = { codigo: string; nombre: string; tipo: string; mes: number; avanceEsperado: string | null; evidencia: string | null };
export type Actividad = { codigo: string; nombre: string; mesInicio: number; mesFin: number; responsable: string | null };
export type Fase = { codigo: string; nombre: string; objetivo: string | null; mesInicio: number; mesFin: number; actividades: Actividad[]; hitos: Hito[] };
export type Cronograma = { duracionMeses: number; supuestos: string | null; fases: Fase[] };

export type FuenteSugerida = {
  tipoFuente: string;
  tipoAporte: string;
  entidad: string | null;
  aliadoId: number | null;
  aliado: string | null;
  monto: number | null;
  moneda: string;
};

export type Previsualizacion = {
  titulo: string;
  resumen: string;
  programaId: number | null;
  tipoProyectoId: number | null;
  duracionMeses: number | null;
  moneda: string;
  presupuestoTotal: number | null;
  montoSolicitado: number | null;
  convocatoriaId: number | null;
  convocatoria: string | null;
  fuentes: FuenteSugerida[];
  pendientes: string[];
  tieneCronograma: boolean;
};

export const ESTADOS_BORRADOR: Record<string, string> = {
  Ideacion: "Ideación",
  EnRedaccion: "En redacción",
  Revision: "En revisión",
  Completado: "Completado",
  Formalizado: "Formalizada",
};

export const TIPOS_HITO = ["Entregable", "Informe", "Reunión", "Pago", "Sprint", "MVP"] as const;

/** Porcentaje de secciones con contenido. */
export function progreso(secciones: Pick<Seccion, "contenido">[]): number {
  if (secciones.length === 0) return 0;
  return Math.round((secciones.filter((s) => s.contenido.trim().length > 0).length / secciones.length) * 100);
}

export function leerCronograma(json: string | null): Cronograma | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as Cronograma;
  } catch {
    return null;
  }
}

export function leerMetadatos(m: Mensaje): { acciones: AccionAplicada[]; sugerencias: string[]; proyectoId?: number; codigo?: string } {
  if (!m.metadatosJson) return { acciones: [], sugerencias: [] };
  try {
    const datos = JSON.parse(m.metadatosJson) as { acciones?: AccionAplicada[]; sugerencias?: string[]; proyectoId?: number; codigo?: string };
    return { acciones: datos.acciones ?? [], sugerencias: datos.sugerencias ?? [], proyectoId: datos.proyectoId, codigo: datos.codigo };
  } catch {
    return { acciones: [], sugerencias: [] };
  }
}

export const tituloSeccion = (s: Pick<Seccion, "numero" | "tituloSeccion">) => (s.numero ? `${s.numero}. ${s.tituloSeccion}` : s.tituloSeccion);

/** fetch con el token de la sesión y un reintento tras renovarla (para descargas y streaming). */
async function fetchAutenticado(ruta: string, opciones: RequestInit = {}): Promise<Response> {
  const ejecutar = () => {
    const headers = new Headers(opciones.headers);
    const token = useAuth.getState().accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(`/api/v1${ruta}`, { ...opciones, headers, credentials: "same-origin" });
  };
  let respuesta = await ejecutar();
  if (respuesta.status === 401 && (await renovarSesion())) respuesta = await ejecutar();
  return respuesta;
}

/** Descarga un archivo generado por la API (docx o xlsx). */
export async function descargarArchivo(ruta: string, nombre: string): Promise<void> {
  const respuesta = await fetchAutenticado(ruta);
  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { error?: string };
    throw new Error(cuerpo.error ?? "No se pudo generar el archivo.");
  }
  const url = URL.createObjectURL(await respuesta.blob());
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

/** Redacción de una sección en streaming (SSE): llama a onFragmento con el texto acumulado. */
export async function redactarEnStreaming(
  borradorId: number,
  codigoSeccion: string,
  instrucciones: string | null,
  onFragmento: (acumulado: string) => void,
): Promise<string> {
  const respuesta = await fetchAutenticado("/proyectos/asistente/redactar-seccion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ borradorId, codigoSeccion, instruccionesUsuario: instrucciones, ideaSeleccionada: null }),
  });
  if (!respuesta.ok || !respuesta.body) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { error?: string };
    throw new Error(cuerpo.error ?? "El asistente no pudo redactar la sección.");
  }
  const lector = respuesta.body.getReader();
  const decodificador = new TextDecoder();
  let acumulado = "";
  let pendiente = "";
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    pendiente += decodificador.decode(value, { stream: true });
    const eventos = pendiente.split("\n\n");
    pendiente = eventos.pop() ?? "";
    for (const evento of eventos) {
      const linea = evento.trim();
      if (!linea.startsWith("data: ")) continue;
      const datos = linea.slice(6);
      if (datos === "[DONE]") continue;
      try {
        const { chunk } = JSON.parse(datos) as { chunk?: string };
        if (chunk) {
          acumulado += chunk;
          onFragmento(acumulado);
        }
      } catch {
        // Evento incompleto o latido.
      }
    }
  }
  return acumulado;
}

type ConvocatoriaItem = { id: number; nombre: string; numero: string | null; estado: string };

export const buscarConvocatorias = async (texto: string): Promise<OpcionAutocompletar[]> => {
  const pagina = await api<Pagina<ConvocatoriaItem>>(`/convocatorias?busqueda=${encodeURIComponent(texto)}`);
  return pagina.items.map((c) => ({ id: c.id, etiqueta: c.nombre, detalle: [c.numero, c.estado].filter(Boolean).join(" · ") }));
};
