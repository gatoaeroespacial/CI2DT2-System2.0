"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Boton, Cargando, claseEntrada } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { Markdown } from "@/components/markdown";
import {
  SECCIONES_PREDETERMINADAS,
  useFormulacionStore,
  type IdeaProyectoPropuesta,
  type SeccionCanvas as SeccionCanvasStore,
  type ResumenConvocatoria,
} from "@/lib/formulacion-store";

type DocumentoTexto = {
  nombreArchivo: string;
  totalPaginas: number;
  totalPalabras: number;
  textoCompleto: string;
};

type ConvocatoriaDisponible = {
  id: number;
  nombre: string;
  numero: string | null;
  estado: string;
};

type DocumentoTdrDisponible = {
  id: number;
  nombreArchivo: string;
  fechaSubida: string;
};

type EvaluacionAlineacion = {
  nivelAlineacion: string;
  resumenEjecutivo: string;
  nivelViabilidad: string;
  analisisCompetitividad: string;
  fortalezas: string[];
  riesgosCriticos: string[];
  criterios: {
    id: string;
    requisito: string;
    tipo: string;
    ponderacion: number | null;
    referenciaTdr: string | null;
  }[];
  matrizCumplimiento: {
    idCriterio: string;
    estado: string;
    evidenciaProyecto: string;
    referenciaProyecto: string | null;
    brecha: string;
  }[];
  recomendaciones: {
    codigoSeccion: string;
    tituloSeccion: string;
    prioridad: string;
    idCriterio: string;
    problema: string;
    accionConcreta: string;
  }[];
};

type FuenteProyecto = "lienzo" | "archivo";
type FuenteConvocatoria = "sesion" | "catalogo" | "archivo";

export default function AsistenteFormulacionPage() {
  const usuario = useAuth((s) => s.usuario);
  const token = useAuth((s) => s.accessToken);
  const [, startTransition] = useTransition();

  const {
    borradorId,
    tituloTentativo,
    lineaInvestigacion,
    convocatoriaNombre,
    convocatoriaResumen,
    textoTdrOriginal,
    ideasPropuestas,
    ideaSeleccionada,
    secciones,
    mensajes,
    pasoActivo,
    seccionActiva,
    streamingTexto,
    seccionEnStreaming,
    cargando,
    setBorradorId,
    setTituloTentativo,
    setContextoInvestigador,
    setConvocatoriaYAnalisis,
    setTextoTdrOriginal,
    seleccionarIdea,
    setIdeaPersonalizada,
    actualizarSeccion,
    cargarSecciones,
    agregarMensaje,
    setStreaming,
    setPasoActivo,
    setSeccionActiva,
    setCargando,
    reiniciarEstado,
  } = useFormulacionStore();

  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [tipoCarga, setTipoCarga] = useState<"tdr" | "borrador">("tdr");
  // Esta pantalla se abre en modo evaluación; la formulación guiada vive en /proyectos/asistente.
  const [modoEvaluacion, setModoEvaluacion] = useState(true);
  const [fuenteProyecto, setFuenteProyecto] = useState<FuenteProyecto>("archivo");
  const [fuenteConvocatoria, setFuenteConvocatoria] = useState<FuenteConvocatoria>(
    textoTdrOriginal ? "sesion" : "archivo"
  );
  const [archivoProyectoEvaluacion, setArchivoProyectoEvaluacion] = useState<File | null>(null);
  const [archivoTdrEvaluacion, setArchivoTdrEvaluacion] = useState<File | null>(null);
  const [seccionesProyectoArchivo, setSeccionesProyectoArchivo] =
    useState<SeccionCanvasStore[] | null>(null);
  const [convocatoriasDisponibles, setConvocatoriasDisponibles] = useState<ConvocatoriaDisponible[]>([]);
  const [busquedaConvocatoria, setBusquedaConvocatoria] = useState("");
  const [convocatoriaSeleccionada, setConvocatoriaSeleccionada] = useState<number | null>(null);
  const [convocatoriaSelectorAbierto, setConvocatoriaSelectorAbierto] = useState(false);
  const [opcionConvocatoriaActiva, setOpcionConvocatoriaActiva] = useState(-1);
  const [documentosTdrDisponibles, setDocumentosTdrDisponibles] = useState<DocumentoTdrDisponible[]>([]);
  const [documentoTdrSeleccionado, setDocumentoTdrSeleccionado] = useState<number | null>(null);
  const [cargandoFuentes, setCargandoFuentes] = useState(false);
  const [evaluacion, setEvaluacion] = useState<EvaluacionAlineacion | null>(null);
  const [recomendacionSeleccionada, setRecomendacionSeleccionada] =
    useState<EvaluacionAlineacion["recomendaciones"][number] | null>(null);
  const [contenidoPropuesto, setContenidoPropuesto] = useState<string | null>(null);
  const [generandoPropuesta, setGenerandoPropuesta] = useState(false);
  const [aplicandoMejora, setAplicandoMejora] = useState(false);
  const [mensajePrompt, setMensajePrompt] = useState("");
  const [seccionObjetivo, setSeccionObjetivo] = useState("justificacion");
  const [ideaPersonalizadaTitulo, setIdeaPersonalizadaTitulo] = useState("");
  const [ideaPersonalizadaDesc, setIdeaPersonalizadaDesc] = useState("");
  const [mostrarModalIdeaPropia, setMostrarModalIdeaPropia] = useState(false);
  const [notificacionExito, setNotificacionExito] = useState<string | null>(null);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);

  const scrollChatRef = useRef<HTMLDivElement>(null);
  const inputArchivoRef = useRef<HTMLInputElement>(null);

  // Inicializar contexto del investigador autenticado
  useEffect(() => {
    if (usuario && !lineaInvestigacion) {
      const lineaDefecto =
        usuario.roles.includes("Investigador") || usuario.roles.includes("Coordinador")
          ? "Tecnologías de Información y Ciencias Computacionales"
          : "Línea General Institucional CI²DT²";
      setContextoInvestigador(null, lineaDefecto);
    }
  }, [usuario, lineaInvestigacion, setContextoInvestigador]);

  // Autoscroll del chat
  useEffect(() => {
    scrollChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, streamingTexto]);

  // Limpiar notificaciones temporales
  useEffect(() => {
    if (notificacionExito) {
      const timer = setTimeout(() => setNotificacionExito(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [notificacionExito]);

  useEffect(() => {
    if (!modoEvaluacion) return;
    let vigente = true;
    const timer = setTimeout(() => {
      setCargandoFuentes(true);
      void api<{
        items: ConvocatoriaDisponible[];
      }>(`/convocatorias?pagina=1&busqueda=${encodeURIComponent(busquedaConvocatoria)}`)
        .then((convocatorias) => {
          if (!vigente) return;
          setConvocatoriasDisponibles(convocatorias.items);
          setOpcionConvocatoriaActiva(-1);
        })
        .catch((err: unknown) => {
          if (vigente) setErrorLocal(err instanceof Error ? err.message : "No se pudieron cargar las fuentes.");
        })
        .finally(() => {
          if (vigente) setCargandoFuentes(false);
        });
    }, 250);
    return () => {
      vigente = false;
      clearTimeout(timer);
    };
  }, [modoEvaluacion, busquedaConvocatoria]);

  useEffect(() => {
    if (!modoEvaluacion || fuenteConvocatoria !== "catalogo" || convocatoriaSeleccionada === null) {
      return;
    }
    let vigente = true;
    void api<DocumentoTdrDisponible[]>(
      `/proyectos/asistente/convocatorias/${convocatoriaSeleccionada}/documentos-tdr`
    )
      .then((documentos) => {
        if (vigente) setDocumentosTdrDisponibles(documentos);
      })
      .catch((err: unknown) => {
        if (vigente) setErrorLocal(err instanceof Error ? err.message : "No se pudieron listar los TDR.");
      })
      .finally(() => {
        if (vigente) setCargandoFuentes(false);
      });
    return () => {
      vigente = false;
    };
  }, [modoEvaluacion, fuenteConvocatoria, convocatoriaSeleccionada]);

  function seleccionarConvocatoria(convocatoria: ConvocatoriaDisponible) {
    if (convocatoriaSeleccionada === convocatoria.id) {
      setConvocatoriaSelectorAbierto(false);
      return;
    }
    setConvocatoriaSeleccionada(convocatoria.id);
    setDocumentoTdrSeleccionado(null);
    setDocumentosTdrDisponibles([]);
    setCargandoFuentes(true);
    setConvocatoriaSelectorAbierto(false);
  }

  async function extraerTextoArchivo(archivo: File): Promise<DocumentoTexto> {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const documento = await api<DocumentoTexto>("/proyectos/asistente/documentos/extraer", {
      method: "POST",
      body: formData,
    });
    if (!documento.textoCompleto.trim()) {
      throw new Error(
        `No se pudo extraer texto de «${archivo.name}». Si es un PDF escaneado, carga una versión con texto seleccionable.`
      );
    }
    return documento;
  }

  // Manejo de carga de documento (TDR o Borrador previo)
  async function procesarDocumento() {
    if (!archivoSeleccionado) return;
    setCargando(true);
    setErrorLocal(null);

    try {
      const datosDoc = await extraerTextoArchivo(archivoSeleccionado);

      agregarMensaje({
        rol: "usuario",
        texto: `He subido el documento "${archivoSeleccionado.name}" (${datosDoc.totalPaginas} páginas, ${datosDoc.totalPalabras.toLocaleString()} palabras).`,
      });

      if (tipoCarga === "tdr") {
        setTextoTdrOriginal(datosDoc.textoCompleto);
        // Analizar TDR y generar ideas
        setPasoActivo("analisis");
        const resAnalisis = await api<{
          resumen: ResumenConvocatoria;
          ideasPropuestas: IdeaProyectoPropuesta[];
        }>("/proyectos/asistente/analizar-tdr", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            textoTdr: datosDoc.textoCompleto,
            nombreConvocatoria: archivoSeleccionado.name.replace(/\.[^/.]+$/, ""),
            lineaInvestigacion: lineaInvestigacion,
          }),
        });

        setConvocatoriaYAnalisis(
          archivoSeleccionado.name.replace(/\.[^/.]+$/, ""),
          resAnalisis.resumen,
          resAnalisis.ideasPropuestas
        );

        agregarMensaje({
          rol: "asistente",
          texto: `Analicé con éxito los Términos de Referencia de **${resAnalisis.resumen.entidad}**. He identificado los rubros elegibles y formulado 3 ideas de proyectos estratégicamente alineadas con tu línea de investigación. Revisa las opciones a continuación:`,
          tipoMensaje: "propuesta_ideas",
          metadatos: resAnalisis,
        });
      } else {
        // Auditar borrador existente (Gap Analysis)
        const resAuditoria = await api<{
          diagnosticoGeneral: string;
          secciones: {
            codigoSeccion: string;
            tituloSeccion: string;
            estado: "Completa" | "Incompleta" | "Faltante";
            contenidoDetectado?: string;
            recomendaciones: string;
          }[];
        }>("/proyectos/asistente/auditar-borrador", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            textoBorrador: datosDoc.textoCompleto,
            convocatoriaMetadataJson: convocatoriaResumen ? JSON.stringify(convocatoriaResumen) : null,
          }),
        });

        // Poblar secciones detectadas
        for (const sec of resAuditoria.secciones) {
          if (sec.contenidoDetectado && sec.contenidoDetectado.trim().length > 0) {
            actualizarSeccion(
              sec.codigoSeccion,
              sec.contenidoDetectado,
              sec.estado === "Completa" ? "Aprobado" : "Generado",
              sec.recomendaciones
            );
          }
        }

        setPasoActivo("canvas");
        agregarMensaje({
          rol: "asistente",
          texto: `### Diagnóstico del Borrador Previo\n${resAuditoria.diagnosticoGeneral}\n\nHe precargado en el panel derecho los apartados identificados en tu documento. ¿Qué sección te gustaría afinar primero?`,
          tipoMensaje: "auditoria_brechas",
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido al procesar el archivo.";
      setErrorLocal(msg);
      agregarMensaje({
        rol: "asistente",
        texto: `Ocurrió un inconveniente al analizar el archivo: ${msg}. Por favor intenta nuevamente o sube otro formato.`,
      });
    } finally {
      setCargando(false);
      setArchivoSeleccionado(null);
    }
  }

  async function evaluarAlineacion() {
    setCargando(true);
    setErrorLocal(null);
    setEvaluacion(null);
    setRecomendacionSeleccionada(null);
    setContenidoPropuesto(null);

    try {
      let textoProyecto: string | null = null;
      let seccionesProyecto: Record<string, string> | null = null;

      if (fuenteProyecto === "archivo") {
        if (!archivoProyectoEvaluacion) throw new Error("Selecciona el documento del proyecto.");
        textoProyecto = (await extraerTextoArchivo(archivoProyectoEvaluacion)).textoCompleto;
        if (textoProyecto.length > 180_000) {
          throw new Error("El documento del proyecto supera el límite de evaluación de 180.000 caracteres.");
        }
        const auditoria = await api<{
          secciones: {
            codigoSeccion: string;
            tituloSeccion: string;
            contenidoDetectado?: string | null;
          }[];
        }>("/proyectos/asistente/auditar-borrador", {
          method: "POST",
          body: JSON.stringify({ textoBorrador: textoProyecto, convocatoriaMetadataJson: null }),
        });
        const seccionesDetectadas = new Map(
          auditoria.secciones.map((seccion) => [seccion.codigoSeccion, seccion])
        );
        setSeccionesProyectoArchivo(
          SECCIONES_PREDETERMINADAS.map((seccion, index) => {
            const detectada = seccionesDetectadas.get(seccion.codigo);
            const contenido = detectada?.contenidoDetectado ?? "";
            return {
              codigoSeccion: seccion.codigo,
              tituloSeccion: detectada?.tituloSeccion ?? seccion.titulo,
              contenido,
              orden: index + 1,
              estado: contenido.trim() ? "Generado" : "Vacio",
              conteoPalabras: contenido.trim() ? contenido.trim().split(/\s+/).length : 0,
            };
          })
        );
      } else {
        setSeccionesProyectoArchivo(null);
        seccionesProyecto = Object.fromEntries(
          Object.entries(secciones).map(([codigo, seccion]) => [codigo, seccion.contenido])
        );
        if (!Object.values(seccionesProyecto).some((contenido) => contenido.trim())) {
          throw new Error("El lienzo actual no tiene contenido. Añade contenido o selecciona un documento del proyecto.");
        }
      }

      let textoTdr: string | null = null;
      let idConvocatoria: number | null = null;
      let idDocumentoTdr: number | null = null;
      let nombreConvocatoria: string | null = null;
      if (fuenteConvocatoria === "archivo") {
        if (!archivoTdrEvaluacion) throw new Error("Selecciona el documento de términos de referencia.");
        textoTdr = (await extraerTextoArchivo(archivoTdrEvaluacion)).textoCompleto;
        nombreConvocatoria = archivoTdrEvaluacion.name.replace(/\.[^/.]+$/, "");
      } else if (fuenteConvocatoria === "catalogo") {
        if (!convocatoriaSeleccionada) throw new Error("Selecciona una convocatoria del catálogo.");
        if (!documentoTdrSeleccionado) throw new Error("Selecciona el TDR adjunto a la convocatoria.");
        idConvocatoria = convocatoriaSeleccionada;
        idDocumentoTdr = documentoTdrSeleccionado;
      } else {
        if (!textoTdrOriginal) throw new Error("No hay un TDR completo cargado en esta sesión.");
        textoTdr = textoTdrOriginal;
        nombreConvocatoria = convocatoriaNombre;
      }

      const resultado = await api<EvaluacionAlineacion>(
        "/proyectos/asistente/evaluar-alineacion",
        {
          method: "POST",
          body: JSON.stringify({
            textoProyecto,
            seccionesProyecto,
            borradorId: null,
            textoTdr,
            convocatoriaId: idConvocatoria,
            documentoTdrId: idDocumentoTdr,
            nombreConvocatoria,
          }),
        }
      );
      setEvaluacion(resultado);
    } catch (err: unknown) {
      setErrorLocal(err instanceof Error ? err.message : "No se pudo completar la evaluación.");
    } finally {
      setCargando(false);
    }
  }

  async function proponerMejora(
    recomendacion: EvaluacionAlineacion["recomendaciones"][number]
  ) {
    const criterio = evaluacion?.criterios.find((c) => c.id === recomendacion.idCriterio);
    if (!criterio) {
      setErrorLocal("No se encontró el criterio asociado a esta recomendación.");
      return;
    }
    setGenerandoPropuesta(true);
    setErrorLocal(null);
    setRecomendacionSeleccionada(recomendacion);
    setContenidoPropuesto(null);
    try {
      const seccionesActuales =
        fuenteProyecto === "archivo" ? seccionesProyectoArchivo ?? [] : Object.values(secciones);
      const seccionesExistentes = Object.fromEntries(
        seccionesActuales.map((seccion) => [seccion.codigoSeccion, seccion.contenido])
      );
      const respuesta = await api<{ contenidoPropuesto: string }>(
        "/proyectos/asistente/proponer-mejora-seccion",
        {
          method: "POST",
          body: JSON.stringify({
            tituloProyecto: tituloTentativo,
            codigoSeccion: recomendacion.codigoSeccion,
            contenidoActual: seccionesExistentes[recomendacion.codigoSeccion] ?? "",
            seccionesExistentes,
            accionConcreta: recomendacion.accionConcreta,
            criterioConvocatoria: criterio.requisito,
            nombreConvocatoria:
              fuenteConvocatoria === "catalogo"
                ? convocatoriasDisponibles.find((c) => c.id === convocatoriaSeleccionada)?.nombre
                : convocatoriaNombre,
          }),
        }
      );
      setContenidoPropuesto(respuesta.contenidoPropuesto);
    } catch (err: unknown) {
      setErrorLocal(err instanceof Error ? err.message : "No se pudo preparar la mejora.");
    } finally {
      setGenerandoPropuesta(false);
    }
  }

  async function confirmarMejora() {
    if (!recomendacionSeleccionada || contenidoPropuesto === null || aplicandoMejora) return;
    const { codigoSeccion, tituloSeccion } = recomendacionSeleccionada;
    setAplicandoMejora(true);
    try {
      let idPersistencia =
        fuenteProyecto === "lienzo" ? borradorId : null;
      if (fuenteProyecto === "archivo") {
        if (!seccionesProyectoArchivo) {
          throw new Error("No se pudo recuperar el contenido del documento importado. Vuelve a evaluarlo.");
        }
        const tituloDetectado =
          seccionesProyectoArchivo.find((seccion) => seccion.codigoSeccion === "titulo")?.contenido.trim();
        const tituloNuevo =
          tituloDetectado ||
          archivoProyectoEvaluacion?.name.replace(/\.[^/.]+$/, "") ||
          tituloTentativo;
        const borradorCreado = await api<{ id: number }>("/proyectos/asistente/borradores", {
          method: "POST",
          body: JSON.stringify({
            tituloTentativo: tituloNuevo,
            programaId: null,
            lineaInvestigacion,
            convocatoriaNombre:
              fuenteConvocatoria === "catalogo"
                ? convocatoriasDisponibles.find((c) => c.id === convocatoriaSeleccionada)?.nombre
                : convocatoriaNombre,
            convocatoriaMetadataJson: null,
          }),
        });
        idPersistencia = borradorCreado.id;
        setBorradorId(borradorCreado.id);
        setTituloTentativo(tituloNuevo);
        const seccionesFinales = seccionesProyectoArchivo.map((seccion) =>
          seccion.codigoSeccion === codigoSeccion
            ? { ...seccion, contenido: contenidoPropuesto, estado: "Modificado" as const }
            : seccion
        );
        cargarSecciones(seccionesFinales);
        await Promise.all(
          seccionesFinales
            .filter((seccion) => seccion.contenido.trim())
            .map((seccion) =>
              api(`/proyectos/asistente/borradores/${borradorCreado.id}/secciones/${seccion.codigoSeccion}`, {
                method: "PUT",
                body: JSON.stringify({
                  contenido: seccion.contenido,
                  estado: seccion.estado === "Vacio" ? "Modificado" : seccion.estado,
                }),
              })
            )
        );
        setSeccionesProyectoArchivo(seccionesFinales);
      }
      if (idPersistencia) {
        if (fuenteProyecto !== "archivo") {
          await api(`/proyectos/asistente/borradores/${idPersistencia}/secciones/${codigoSeccion}`, {
            method: "PUT",
            body: JSON.stringify({ contenido: contenidoPropuesto, estado: "Modificado" }),
          });
        }
      }
      actualizarSeccion(codigoSeccion, contenidoPropuesto, "Modificado");
      setSeccionActiva(codigoSeccion);
      setNotificacionExito(
        idPersistencia
          ? `La propuesta se guardó en «${tituloSeccion}».`
          : `La propuesta se aplicó al lienzo local en «${tituloSeccion}».`
      );
      setRecomendacionSeleccionada(null);
      setContenidoPropuesto(null);
    } catch (err: unknown) {
      setErrorLocal(err instanceof Error ? err.message : "No se pudo guardar la mejora.");
    } finally {
      setAplicandoMejora(false);
    }
  }

  // Crear o asegurar borrador en backend
  async function asegurarBorradorEnServidor(): Promise<number> {
    if (borradorId) return borradorId;

    const res = await api<{ id: number }>("/proyectos/asistente/borradores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tituloTentativo,
        lineaInvestigacion,
        convocatoriaNombre,
        convocatoriaMetadataJson: convocatoriaResumen ? JSON.stringify(convocatoriaResumen) : null,
      }),
    });

    setBorradorId(res.id);
    return res.id;
  }

  // Redacción en streaming SSE de una sección
  async function redactarSeccionConIa(codigo: string, instruccionesExtra?: string) {
    setCargando(true);
    setStreaming(codigo, "");
    setErrorLocal(null);

    try {
      const idBorrador = await asegurarBorradorEnServidor();

      agregarMensaje({
        rol: "usuario",
        texto: `Por favor redacta la sección **${secciones[codigo]?.tituloSeccion ?? codigo}**${
          instruccionesExtra ? `. Instrucciones adicionales: ${instruccionesExtra}` : ""
        }.`,
      });

      const res = await fetch("/api/v1/proyectos/asistente/redactar-seccion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          borradorId: idBorrador,
          codigoSeccion: codigo,
          instruccionesUsuario: instruccionesExtra || mensajePrompt || null,
          ideaSeleccionada: ideaSeleccionada ? `${ideaSeleccionada.titulo}: ${ideaSeleccionada.descripcionBreve}` : null,
        }),
      });

      if (!res.ok) throw new Error("Error en el servicio de redacción con streaming.");
      if (!res.body) throw new Error("Flujo de respuesta no disponible.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acumulado = "";
      // Un evento SSE puede llegar partido entre dos lecturas: se guarda el resto incompleto.
      let pendiente = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        pendiente += decoder.decode(value, { stream: true });
        const lineas = pendiente.split("\n\n");
        pendiente = lineas.pop() ?? "";

        for (const linea of lineas) {
          const limpia = linea.trim();
          if (!limpia.startsWith("data: ")) continue;
          const datos = limpia.slice(6);
          if (datos === "[DONE]") break;

          try {
            const parsed = JSON.parse(datos);
            if (parsed.chunk) {
              acumulado += parsed.chunk;
              setStreaming(codigo, acumulado);
            }
          } catch {
            // Ignorar chunk parcial
          }
        }
      }

      agregarMensaje({
        rol: "asistente",
        texto: acumulado,
        tipoMensaje: "propuesta_seccion",
        seccionDestino: codigo,
      });

      setMensajePrompt("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al redactar la sección.";
      setErrorLocal(msg);
      agregarMensaje({
        rol: "asistente",
        texto: `No pude completar la redacción de la sección: ${msg}`,
      });
    } finally {
      setCargando(false);
      setStreaming(null, null);
    }
  }

  // Transferencia de propuesta al Canvas
  async function transferirAlBorrador(codigoSeccion: string, contenido: string) {
    startTransition(() => {
      actualizarSeccion(codigoSeccion, contenido, "Generado");
      setSeccionActiva(codigoSeccion);
      setNotificacionExito(`¡Sección "${secciones[codigoSeccion]?.tituloSeccion}" añadida al borrador con éxito!`);
    });

    if (borradorId) {
      try {
        await api(`/proyectos/asistente/borradores/${borradorId}/secciones/${codigoSeccion}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contenido, estado: "Generado" }),
        });
      } catch {
        // Sync optimista en cliente ya aplicado
      }
    }
  }

  // Guardado manual o aprobación
  async function alternarAprobacionSeccion(codigo: string) {
    const sec = secciones[codigo];
    if (!sec) return;
    const nuevoEstado = sec.estado === "Aprobado" ? "Modificado" : "Aprobado";
    actualizarSeccion(codigo, sec.contenido, nuevoEstado);

    if (borradorId) {
      await api(`/proyectos/asistente/borradores/${borradorId}/secciones/${codigo}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenido: sec.contenido, estado: nuevoEstado }),
      }).catch(() => {});
    }
  }

  // Descarga del borrador consolidado en formato Word (.docx)
  async function descargarDocx() {
    setExportando(true);
    setErrorLocal(null);

    try {
      // 1. Asegurar borrador y sincronizar secciones en el servidor
      const id = await asegurarBorradorEnServidor();
      for (const [codigo, sec] of Object.entries(secciones)) {
        if (sec.contenido) {
          await api(`/proyectos/asistente/borradores/${id}/secciones/${codigo}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contenido: sec.contenido, estado: sec.estado }),
          }).catch(() => {});
        }
      }

      // 2. Solicitar el archivo binario DOCX
      const res = await fetch(`/api/v1/proyectos/asistente/borradores/${id}/exportar-docx`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        throw new Error("No se pudo generar el archivo DOCX.");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const nombreLimpio = tituloTentativo.replace(/[^\w\-\.]+/g, "_").slice(0, 40);
      a.download = `${nombreLimpio || "Proyecto"}_Borrador.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setNotificacionExito("¡Documento Word (.docx) generado y descargado exitosamente!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al exportar el documento.";
      setErrorLocal(msg);
    } finally {
      setExportando(false);
    }
  }

  // Métricas de progreso
  const totalPalabrasProyecto = Object.values(secciones).reduce((acc, s) => acc + s.conteoPalabras, 0);
  const seccionesConContenido = Object.values(secciones).filter((s) => s.contenido.trim().length > 0).length;
  const porcentajeAvance = Math.round((seccionesConContenido / SECCIONES_PREDETERMINADAS.length) * 100);
  const convocatoriaSeleccionadaInfo = convocatoriasDisponibles.find(
    (convocatoria) => convocatoria.id === convocatoriaSeleccionada
  );
  const convocatoriaSeleccionadaLabel = convocatoriaSeleccionadaInfo
    ? `${convocatoriaSeleccionadaInfo.nombre}${
        convocatoriaSeleccionadaInfo.numero ? ` (${convocatoriaSeleccionadaInfo.numero})` : ""
      }`
    : "";

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Encabezado de Navegación y Contexto */}
      <div className="flex flex-col justify-between gap-4 border-b border-outline-variant pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <Link href="/proyectos" className="hover:underline">
              Proyectos
            </Link>
            <span>/</span>
            <Link href="/proyectos/asistente" className="hover:underline">
              Asistente de formulación
            </Link>
            <span>/</span>
            <span className="font-semibold text-primary">Evaluar frente a una convocatoria</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Evaluar una propuesta frente a una convocatoria</h1>
          <p className="text-xs text-on-surface-variant">
            Investigador: <span className="font-medium text-on-surface">{usuario ? `${usuario.nombres} ${usuario.apellidos}` : "Investigador"}</span> | Línea:{" "}
            <span className="font-medium text-primary">{lineaInvestigacion ?? "CI²DT²"}</span>
            {convocatoriaNombre && (
              <>
                {" "}
                | Convocatoria: <span className="font-medium text-on-surface">{convocatoriaNombre}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {borradorId && (
            <span className="rounded-full bg-primary-fixed/30 px-3 py-1 text-xs font-semibold text-primary border border-primary-fixed">
              Borrador #{borradorId} Guardado
            </span>
          )}
          <Boton
            variante="primario"
            disabled={exportando || cargando}
            onClick={descargarDocx}
            className="flex items-center gap-1.5 shadow-xs text-xs py-2 px-3 font-semibold"
          >
            <span>📥 {exportando ? "Generando Word..." : "Descargar Borrador (.DOCX)"}</span>
          </Boton>
          <Boton
            variante="secundario"
            onClick={() => {
              if (confirm("¿Deseas reiniciar la sesión de formulación? Se limpiará el lienzo actual.")) {
                reiniciarEstado();
                setModoEvaluacion(false);
                setFuenteProyecto("lienzo");
                setFuenteConvocatoria("archivo");
                setEvaluacion(null);
                setRecomendacionSeleccionada(null);
                setContenidoPropuesto(null);
                setArchivoProyectoEvaluacion(null);
                setArchivoTdrEvaluacion(null);
                setConvocatoriaSeleccionada(null);
                setDocumentoTdrSeleccionado(null);
                setSeccionesProyectoArchivo(null);
              }
            }}
          >
            Reiniciar
          </Boton>
          <Link
            href="/proyectos/asistente"
            className="inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-container-low"
          >
            Volver al asistente
          </Link>
        </div>
      </div>

      {/* Alerta de Notificación de Inserción */}
      {notificacionExito && (
        <div
          role="status"
          className="flex items-center justify-between rounded-md border border-primary-fixed bg-primary-fixed/30 px-4 py-3 text-sm font-medium text-primary shadow-sm animate-pulse"
        >
          <span>✨ {notificacionExito}</span>
          <button
            type="button"
            onClick={() => setNotificacionExito(null)}
            className="text-primary hover:text-primary text-xs uppercase font-bold"
          >
            Cerrar
          </button>
        </div>
      )}

      {errorLocal && (
        <div role="alert" className="rounded-md border border-error/30 bg-error-container p-3 text-sm text-error">
          {errorLocal}
        </div>
      )}

      {/* 2. Layout Dual-Pane: Chat Interactivo (Izquierda) + Draft Canvas (Derecha) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* PANEL IZQUIERDO: CHAT, INGESTA E INTERACCIÓN (5 columnas) */}
        <div className="flex flex-col rounded-lg border border-outline-variant bg-surface-container-lowest shadow-sm lg:col-span-5 h-[calc(100vh-14rem)] min-h-[580px]">
          {/* Header del Panel */}
          <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-secondary animate-pulse" />
              <h2 className="text-sm font-semibold text-on-surface">Asistente de Formulación</h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
              <span className="capitalize">{pasoActivo}</span>
            </div>
          </div>

          {/* Área de Mensajes y Formularios de Etapa */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
            {/* Mensaje de Bienvenida */}
            <div className="rounded-lg bg-surface-container-low p-3.5 text-on-surface border border-outline-variant">
              <p className="font-semibold text-on-surface mb-1">
                ¡Hola, {usuario ? `${usuario.nombres} ${usuario.apellidos}` : "Investigador"}!
              </p>
              <p className="text-xs text-on-surface-variant mb-3">
                Soy tu Asistente Científico para estructurar y redactar propuestas de investigación. Para comenzar:
              </p>
              <div className="mb-3 flex flex-wrap gap-2">
                <Boton
                  variante={modoEvaluacion ? "secundario" : "primario"}
                  onClick={() => setModoEvaluacion(false)}
                  className="text-xs"
                >
                  Continuar formulando
                </Boton>
                <Boton
                  variante={modoEvaluacion ? "primario" : "secundario"}
                  onClick={() => {
                    setModoEvaluacion(true);
                    setErrorLocal(null);
                  }}
                  className="text-xs"
                >
                  Evaluar proyecto vs. convocatoria
                </Boton>
              </div>

              {modoEvaluacion ? (
                <div className="space-y-4 rounded-lg border border-primary-fixed bg-surface-container-lowest p-3">
                  <p className="text-xs leading-relaxed text-on-surface-variant">
                    Compara un proyecto con los requisitos de una convocatoria. Puedes reutilizar el lienzo o
                    cargar documentos distintos; la evaluación no modificará el borrador.
                  </p>
                  <div className="space-y-2">
                    <label htmlFor="fuente-proyecto" className="block text-xs font-semibold text-on-surface">
                      1. Tu proyecto (borrador o final)
                    </label>
                    <select
                      id="fuente-proyecto"
                      className={claseEntrada}
                      value={fuenteProyecto}
                      onChange={(e) => setFuenteProyecto(e.target.value as FuenteProyecto)}
                    >
                      <option value="lienzo">Usar el lienzo actual</option>
                      <option value="archivo">Subir un PDF o DOCX</option>
                    </select>
                    {fuenteProyecto === "archivo" && (
                      <>
                        <input
                          type="file"
                          accept=".pdf,.docx"
                          aria-label="Documento del proyecto en PDF o DOCX"
                          className="block w-full text-xs text-on-surface-variant file:mr-3 file:rounded-md file:border file:border-outline-variant file:bg-surface-container-low file:px-3 file:py-2 file:text-xs file:font-semibold file:text-on-surface"
                          onChange={(e) => setArchivoProyectoEvaluacion(e.target.files?.[0] ?? null)}
                        />
                        {archivoProyectoEvaluacion && (
                          <p className="text-xs text-on-surface-variant">{archivoProyectoEvaluacion.name}</p>
                        )}
                      </>
                    )}
                    {fuenteProyecto === "lienzo" && (
                      <p className="text-xs text-on-surface-variant">
                        {seccionesConContenido} apartado(s) con contenido en el lienzo actual.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-outline-variant pt-3">
                    <label htmlFor="fuente-convocatoria" className="block text-xs font-semibold text-on-surface">
                      2. Términos de referencia / convocatoria
                    </label>
                    <select
                      id="fuente-convocatoria"
                      className={claseEntrada}
                      value={fuenteConvocatoria}
                      onChange={(e) => {
                        const fuente = e.target.value as FuenteConvocatoria;
                        setFuenteConvocatoria(fuente);
                        setCargandoFuentes(fuente === "catalogo" && convocatoriaSeleccionada !== null);
                      }}
                    >
                      {textoTdrOriginal && <option value="sesion">Reutilizar TDR cargado en esta sesión</option>}
                      <option value="catalogo">Elegir convocatoria del sistema</option>
                      <option value="archivo">Subir un PDF o DOCX</option>
                    </select>
                    {fuenteConvocatoria === "catalogo" && (
                      <>
                        <input
                          type="search"
                          role="combobox"
                          aria-label="Buscar y seleccionar convocatoria"
                          aria-autocomplete="list"
                          aria-expanded={convocatoriaSelectorAbierto}
                          aria-controls="opciones-convocatoria"
                          aria-activedescendant={
                            convocatoriaSelectorAbierto && convocatoriasDisponibles[opcionConvocatoriaActiva]
                              ? `opcion-convocatoria-${convocatoriasDisponibles[opcionConvocatoriaActiva].id}`
                              : undefined
                          }
                          className={claseEntrada}
                          placeholder="Busca y selecciona una convocatoria"
                          value={
                            convocatoriaSelectorAbierto
                              ? busquedaConvocatoria
                              : convocatoriaSeleccionadaLabel || busquedaConvocatoria
                          }
                          onFocus={() => {
                            if (convocatoriaSeleccionada !== null) setBusquedaConvocatoria("");
                            setOpcionConvocatoriaActiva(-1);
                            setConvocatoriaSelectorAbierto(true);
                          }}
                          onBlur={() => setConvocatoriaSelectorAbierto(false)}
                          onChange={(e) => {
                            setBusquedaConvocatoria(e.target.value);
                            setOpcionConvocatoriaActiva(-1);
                            setConvocatoriaSelectorAbierto(true);
                            if (convocatoriaSeleccionada !== null) {
                              setConvocatoriaSeleccionada(null);
                              setDocumentoTdrSeleccionado(null);
                              setDocumentosTdrDisponibles([]);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowDown") {
                              e.preventDefault();
                              setConvocatoriaSelectorAbierto(true);
                              if (convocatoriasDisponibles.length > 0) {
                                setOpcionConvocatoriaActiva((actual) =>
                                  actual < 0
                                    ? 0
                                    : Math.min(actual + 1, convocatoriasDisponibles.length - 1)
                                );
                              }
                            } else if (e.key === "ArrowUp") {
                              e.preventDefault();
                              setOpcionConvocatoriaActiva((actual) =>
                                actual <= 0 ? convocatoriasDisponibles.length - 1 : actual - 1
                              );
                            } else if (e.key === "Enter" && convocatoriaSelectorAbierto) {
                              e.preventDefault();
                              const convocatoria = convocatoriasDisponibles[opcionConvocatoriaActiva];
                              if (convocatoria) seleccionarConvocatoria(convocatoria);
                            } else if (e.key === "Escape") {
                              setConvocatoriaSelectorAbierto(false);
                            }
                          }}
                        />
                        {convocatoriaSelectorAbierto && (
                          <div
                            id="opciones-convocatoria"
                            role="listbox"
                            aria-label="Convocatorias disponibles"
                            aria-busy={cargandoFuentes}
                            className="max-h-52 overflow-y-auto rounded-md border border-outline-variant bg-surface shadow-sm"
                          >
                            {convocatoriasDisponibles.map((convocatoria, index) => (
                              <div
                                id={`opcion-convocatoria-${convocatoria.id}`}
                                key={convocatoria.id}
                                role="option"
                                aria-selected={convocatoria.id === convocatoriaSeleccionada}
                                className={`cursor-pointer px-3 py-2 text-sm text-on-surface hover:bg-surface-container-high ${
                                  index === opcionConvocatoriaActiva ? "bg-surface-container-high" : ""
                                }`}
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => setOpcionConvocatoriaActiva(index)}
                                onClick={() => seleccionarConvocatoria(convocatoria)}
                              >
                                {convocatoria.nombre}
                                {convocatoria.numero ? ` (${convocatoria.numero})` : ""}
                              </div>
                            ))}
                            {cargandoFuentes && convocatoriasDisponibles.length === 0 && (
                              <p role="status" className="px-3 py-2 text-xs text-on-surface-variant">
                                Buscando convocatorias…
                              </p>
                            )}
                            {!cargandoFuentes && convocatoriasDisponibles.length === 0 && (
                              <p className="px-3 py-2 text-xs text-on-surface-variant">
                                No se encontraron convocatorias.
                              </p>
                            )}
                          </div>
                        )}
                        {convocatoriaSeleccionada !== null && (
                          documentosTdrDisponibles.length > 0 ? (
                            <select
                              aria-label="TDR adjunto"
                              className={claseEntrada}
                              value={documentoTdrSeleccionado ?? ""}
                              onChange={(e) =>
                                setDocumentoTdrSeleccionado(e.target.value ? Number(e.target.value) : null)
                              }
                            >
                              <option value="">Selecciona el TDR adjunto</option>
                              {documentosTdrDisponibles.map((documento) => (
                                <option key={documento.id} value={documento.id}>{documento.nombreArchivo}</option>
                              ))}
                            </select>
                          ) : (
                            <p className="text-xs text-warning">
                              {cargandoFuentes
                                ? "Buscando términos adjuntos…"
                                : "Esta convocatoria no tiene PDF/DOCX adjunto. Sube el TDR para evaluarla."}
                            </p>
                          )
                        )}
                      </>
                    )}
                    {fuenteConvocatoria === "archivo" && (
                      <>
                        <input
                          type="file"
                          accept=".pdf,.docx"
                          aria-label="Términos de referencia en PDF o DOCX"
                          className="block w-full text-xs text-on-surface-variant file:mr-3 file:rounded-md file:border file:border-outline-variant file:bg-surface-container-low file:px-3 file:py-2 file:text-xs file:font-semibold file:text-on-surface"
                          onChange={(e) => setArchivoTdrEvaluacion(e.target.files?.[0] ?? null)}
                        />
                        {archivoTdrEvaluacion && (
                          <p className="text-xs text-on-surface-variant">{archivoTdrEvaluacion.name}</p>
                        )}
                      </>
                    )}
                    {fuenteConvocatoria === "sesion" && (
                      <p className="text-xs text-on-surface-variant">
                        Se reutilizará el texto completo del TDR ya cargado en esta sesión.
                      </p>
                    )}
                  </div>
                  <Boton disabled={cargando || cargandoFuentes} onClick={() => void evaluarAlineacion()} className="w-full">
                    {cargando ? "Evaluando documentos…" : "Evaluar alineación"}
                  </Boton>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTipoCarga("tdr");
                      inputArchivoRef.current?.click();
                    }}
                    className="flex items-center justify-between rounded-md border border-primary-fixed bg-surface-container-lowest p-2.5 text-left text-xs font-medium text-primary hover:bg-primary-fixed/30 transition-colors shadow-sm"
                  >
                    <span>📄 Subir Términos de Referencia (TDR)</span>
                    <span className="text-[10px] bg-primary-fixed/30 text-primary px-1.5 py-0.5 rounded font-mono">PDF / DOCX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoCarga("borrador");
                      inputArchivoRef.current?.click();
                    }}
                    className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container-lowest p-2.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <span>📝 Importar un Borrador Previo</span>
                    <span className="text-[10px] bg-surface-container text-on-surface-variant px-1.5 py-0.5 rounded font-mono">Gap Analysis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarModalIdeaPropia(true)}
                    className="flex items-center justify-between rounded-md border border-dashed border-outline-variant bg-surface-container-lowest p-2 text-left text-xs font-medium text-on-surface-variant hover:bg-surface-container-low"
                  >
                    <span>💡 Comenzar con mi propia idea personalizada</span>
                  </button>
                </div>
              )}

              {!modoEvaluacion && (
                <input
                  ref={inputArchivoRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setArchivoSeleccionado(file);
                  }}
                />
              )}
            </div>

            {/* Archivo Seleccionado pendiente de procesamiento */}
            {archivoSeleccionado && (
              <div className="rounded-lg border border-primary-fixed bg-primary-fixed/30/70 p-3 text-xs">
                <p className="font-semibold text-primary mb-1">
                  Archivo listo para {tipoCarga === "tdr" ? "análisis de TDR" : "auditoría de borrador"}:
                </p>
                <p className="text-primary font-mono mb-2">
                  {archivoSeleccionado.name} ({(archivoSeleccionado.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
                <div className="flex gap-2">
                  <Boton disabled={cargando} onClick={procesarDocumento} className="text-xs py-1.5 px-3">
                    {cargando ? "Procesando..." : "Analizar con Agente IA"}
                  </Boton>
                  <Boton
                    variante="secundario"
                    disabled={cargando}
                    onClick={() => setArchivoSeleccionado(null)}
                    className="text-xs py-1.5 px-3"
                  >
                    Cancelar
                  </Boton>
                </div>
              </div>
            )}

            {modoEvaluacion && evaluacion && (
              <section aria-labelledby="resultado-evaluacion" aria-live="polite" className="space-y-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-3">
                <div className="space-y-1">
                  <h3 id="resultado-evaluacion" className="font-headline-sm text-sm font-bold text-on-surface">
                    Resultado de alineación: {evaluacion.nivelAlineacion}
                  </h3>
                  <p className="text-xs leading-relaxed text-on-surface">{evaluacion.resumenEjecutivo}</p>
                  <p className="text-xs text-on-surface-variant">
                    Viabilidad cualitativa: <strong>{evaluacion.nivelViabilidad}</strong>. No es una probabilidad
                    de adjudicación.
                  </p>
                </div>
                <div className="rounded-md bg-surface-container-low p-2 text-xs">
                  <h4 className="mb-1 font-semibold text-on-surface">Competitividad</h4>
                  <p className="text-on-surface-variant">{evaluacion.analisisCompetitividad}</p>
                </div>
                {evaluacion.riesgosCriticos.length > 0 && (
                  <div className="rounded-md border border-error/30 bg-error-container p-2 text-xs text-on-error-container">
                    <h4 className="mb-1 font-semibold">Riesgos críticos</h4>
                    <ul className="list-disc space-y-1 pl-4">
                      {evaluacion.riesgosCriticos.map((riesgo, index) => <li key={index}>{riesgo}</li>)}
                    </ul>
                  </div>
                )}
                {evaluacion.fortalezas.length > 0 && (
                  <div className="text-xs">
                    <h4 className="mb-1 font-semibold text-on-surface">Fortalezas identificadas</h4>
                    <ul className="list-disc space-y-1 pl-4 text-on-surface-variant">
                      {evaluacion.fortalezas.map((fortaleza, index) => <li key={index}>{fortaleza}</li>)}
                    </ul>
                  </div>
                )}
                <div className="space-y-2">
                  <h4 className="font-semibold text-on-surface">Matriz de cumplimiento</h4>
                  {evaluacion.matrizCumplimiento.map((fila) => {
                    const criterio = evaluacion.criterios.find((c) => c.id === fila.idCriterio);
                    return (
                      <article key={fila.idCriterio} className="rounded-md border border-outline-variant p-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-semibold text-on-surface">{criterio?.requisito ?? fila.idCriterio}</span>
                          <span className="rounded-full bg-surface-container px-2 py-0.5 font-semibold text-on-surface">
                            {fila.estado}
                          </span>
                        </div>
                          {criterio && (
                            <p className="mt-1 text-on-surface-variant">
                              {criterio.tipo}
                              {criterio.ponderacion !== null ? ` · Ponderación publicada: ${criterio.ponderacion}%` : ""}
                            </p>
                          )}
                        {criterio?.referenciaTdr && (
                          <p className="mt-1 text-on-surface-variant">TDR: {criterio.referenciaTdr}</p>
                        )}
                        {fila.evidenciaProyecto && (
                          <p className="mt-1 text-on-surface-variant">
                            Evidencia: {fila.evidenciaProyecto}
                            {fila.referenciaProyecto ? ` (${fila.referenciaProyecto})` : ""}
                          </p>
                        )}
                        {fila.brecha && <p className="mt-1 font-medium text-on-surface">Brecha: {fila.brecha}</p>}
                      </article>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-on-surface">Mejoras recomendadas</h4>
                  {evaluacion.recomendaciones.map((recomendacion, index) => (
                    <article key={`${recomendacion.idCriterio}-${index}`} className="rounded-md border border-outline-variant p-2 text-xs">
                      <p className="font-semibold text-on-surface">
                        {recomendacion.tituloSeccion} · Prioridad {recomendacion.prioridad}
                      </p>
                      <p className="mt-1 text-on-surface-variant">{recomendacion.problema}</p>
                      <p className="mt-1 text-on-surface">{recomendacion.accionConcreta}</p>
                      <Boton
                        variante="secundario"
                        disabled={generandoPropuesta}
                        onClick={() => void proponerMejora(recomendacion)}
                        className="mt-2 text-xs"
                      >
                        {generandoPropuesta && recomendacionSeleccionada === recomendacion
                          ? "Preparando vista previa…"
                          : "Ver propuesta para esta sección"}
                      </Boton>
                    </article>
                  ))}
                </div>
                {recomendacionSeleccionada && (
                  <div className="space-y-2 rounded-md border border-primary-fixed bg-primary-fixed/20 p-2">
                    <label htmlFor="contenido-propuesto" className="block text-xs font-semibold text-on-surface">
                      Vista previa: {recomendacionSeleccionada.tituloSeccion}
                    </label>
                    {contenidoPropuesto === null ? (
                      <p className="text-xs text-on-surface-variant">Generando una propuesta que puedes revisar antes de aplicar.</p>
                    ) : (
                      <>
                        {fuenteProyecto === "archivo" && (
                          <p className="text-xs text-on-surface-variant">
                            Al confirmar, se creará un nuevo borrador con los apartados detectados y la mejora revisada.
                          </p>
                        )}
                        <textarea
                          id="contenido-propuesto"
                          rows={8}
                          className={`${claseEntrada} text-xs`}
                          value={contenidoPropuesto}
                          onChange={(e) => setContenidoPropuesto(e.target.value)}
                        />
                        <div className="flex flex-wrap gap-2">
                          <Boton disabled={!contenidoPropuesto.trim() || aplicandoMejora} onClick={() => void confirmarMejora()} className="text-xs">
                            {aplicandoMejora
                              ? "Guardando mejora…"
                              : fuenteProyecto === "archivo"
                                ? "Confirmar y guardar como nuevo borrador"
                                : "Confirmar y aplicar a esta sección"}
                          </Boton>
                          <Boton
                            variante="secundario"
                            onClick={() => {
                              setRecomendacionSeleccionada(null);
                              setContenidoPropuesto(null);
                            }}
                            className="text-xs"
                          >
                            Descartar propuesta
                          </Boton>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Tarjeta de Resumen Ejecutivo de la Convocatoria si existe */}
            {convocatoriaResumen && !modoEvaluacion && (
              <div className="rounded-lg border border-outline-variant bg-surface-container-low p-3 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-outline-variant pb-1.5">
                  <span className="font-bold text-on-surface uppercase tracking-wide">
                    {convocatoriaResumen.entidad}
                  </span>
                  <span className="rounded bg-primary-fixed/30 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    Tope: {convocatoriaResumen.montoMaximo ?? "Consultar"}
                  </span>
                </div>
                <p className="text-on-surface">{convocatoriaResumen.objetivoConvocatoria}</p>
                <div>
                  <span className="font-semibold text-on-surface block mb-1">Rubros Financiables:</span>
                  <div className="flex flex-wrap gap-1">
                    {convocatoriaResumen.rubrosFinanciables.map((rubro, idx) => (
                      <span key={idx} className="rounded-md bg-surface-container-lowest border border-outline-variant px-2 py-0.5 text-[11px]">
                        {rubro}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Ideas Propuestas por el Asistente */}
            {ideasPropuestas.length > 0 && !ideaSeleccionada && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase text-on-surface-variant tracking-wider">
                  Ideas de Proyectos Propuestas para tu Línea:
                </p>
                {ideasPropuestas.map((idea) => (
                  <div
                    key={idea.id}
                    className="rounded-lg border border-outline-variant bg-surface-container-lowest p-3 hover:border-primary-fixed-dim hover:shadow-sm transition-all space-y-2"
                  >
                    <h4 className="font-semibold text-primary text-xs">{idea.titulo}</h4>
                    <p className="text-xs text-on-surface-variant">{idea.descripcionBreve}</p>
                    <div className="rounded bg-surface-container-low p-2 text-[11px] text-on-surface-variant border border-outline-variant">
                      <strong>Alineación TDR:</strong> {idea.justificacionAlineacion}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex flex-wrap gap-1">
                        {idea.palabrasClave.map((k, i) => (
                          <span key={i} className="text-[10px] bg-surface-container text-on-surface-variant px-1.5 py-0.2 rounded">
                            #{k}
                          </span>
                        ))}
                      </div>
                      <Boton onClick={() => seleccionarIdea(idea)} className="text-xs py-1 px-2.5">
                        Seleccionar esta Idea
                      </Boton>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Historial de Mensajes de Conversación */}
            {mensajes.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.rol === "usuario" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[92%] rounded-lg p-3 text-xs leading-relaxed ${
                    msg.rol === "usuario"
                      ? "bg-primary text-white"
                      : "bg-surface-container text-on-surface border border-outline-variant"
                  }`}
                >
                  {msg.rol === "usuario" ? (
                    <div className="whitespace-pre-wrap">{msg.texto}</div>
                  ) : (
                    <Markdown contenido={msg.texto} />
                  )}

                  {/* Botón de Inserción directa en el borrador si es una sección redactada */}
                  {msg.tipoMensaje === "propuesta_seccion" && msg.seccionDestino && (
                    <div className="mt-3 border-t border-outline-variant pt-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-on-surface-variant">
                        Sección: {secciones[msg.seccionDestino]?.tituloSeccion ?? msg.seccionDestino}
                      </span>
                      <Boton
                        onClick={() => transferirAlBorrador(msg.seccionDestino!, msg.texto)}
                        className="text-xs py-1 px-3 bg-primary hover:bg-primary text-white font-medium shadow-sm"
                      >
                        ✨ Añadir al Borrador
                      </Boton>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Indicador de Streaming en Vivo */}
            {seccionEnStreaming && (
              <div className="rounded-lg border border-primary-fixed bg-primary-fixed/30/50 p-3 text-xs space-y-2">
                <div className="flex items-center gap-2 text-primary font-semibold">
                  <span className="h-2 w-2 rounded-full bg-secondary animate-ping" />
                  Redactando sección: {secciones[seccionEnStreaming]?.tituloSeccion ?? seccionEnStreaming}...
                </div>
                <div className="font-sans text-on-surface bg-surface-container-lowest p-2 rounded border border-primary-fixed max-h-48 overflow-y-auto">
                  {streamingTexto ? (
                    <Markdown contenido={streamingTexto} />
                  ) : (
                    "Conectando con el redactor científico..."
                  )}
                </div>
              </div>
            )}

            {cargando && !seccionEnStreaming && <Cargando texto="El Asistente está analizando..." />}

            <div ref={scrollChatRef} />
          </div>

          {/* Input conversacional y selector de sección objetivo */}
          <div className="border-t border-outline-variant bg-surface-container-low p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-on-surface-variant font-medium">Sección objetivo:</span>
              <select
                value={seccionObjetivo}
                onChange={(e) => setSeccionObjetivo(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface focus:outline-none focus:border-primary-fixed-dim"
              >
                {SECCIONES_PREDETERMINADAS.map((s) => (
                  <option key={s.codigo} value={s.codigo}>
                    {s.orden}. {s.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <textarea
                rows={2}
                value={mensajePrompt}
                onChange={(e) => setMensajePrompt(e.target.value)}
                placeholder="Indica qué deseas que el asistente formule o mejore para esta sección..."
                className={`${claseEntrada} text-xs resize-none`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (mensajePrompt.trim() && !cargando) {
                      void redactarSeccionConIa(seccionObjetivo, mensajePrompt.trim());
                    }
                  }
                }}
              />
              <Boton
                disabled={cargando || !mensajePrompt.trim()}
                onClick={() => redactarSeccionConIa(seccionObjetivo, mensajePrompt.trim())}
                className="self-end text-xs px-3 py-2"
              >
                Redactar
              </Boton>
            </div>
          </div>
        </div>

        {/* PANEL DERECHO: DRAFT CANVAS (LIENZO DE FORMULACIÓN) (7 columnas) */}
        <div className="flex flex-col rounded-lg border border-outline-variant bg-surface-container-lowest shadow-sm lg:col-span-7 h-[calc(100vh-14rem)] min-h-[580px]">
          {/* Header del Canvas */}
          <div className="flex flex-col gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-on-surface">Draft Canvas (Lienzo del Borrador)</h2>
              <p className="text-xs text-on-surface-variant">
                {seccionesConContenido} de {SECCIONES_PREDETERMINADAS.length} apartados redactados ·{" "}
                <span className="font-semibold text-primary">
                  {totalPalabrasProyecto.toLocaleString()} palabras
                </span>
              </p>
            </div>

            {/* Barra de Progreso */}
            <div className="flex items-center gap-3">
              <div className="w-28 bg-surface-container-high rounded-full h-2 overflow-hidden">
                <div
                  className="bg-secondary h-2 rounded-full transition-all duration-500"
                  style={{ width: `${porcentajeAvance}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-on-surface">{porcentajeAvance}%</span>
            </div>
          </div>

          {/* Navegación por Pestañas / Acordeón de Secciones */}
          <div className="flex border-b border-outline-variant bg-surface-container/60 overflow-x-auto text-xs px-2 pt-2 gap-1">
            {SECCIONES_PREDETERMINADAS.map((s) => {
              const sec = secciones[s.codigo];
              const tieneTexto = sec?.contenido && sec.contenido.trim().length > 0;
              const estaActiva = seccionActiva === s.codigo;

              return (
                <button
                  key={s.codigo}
                  type="button"
                  onClick={() => setSeccionActiva(s.codigo)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-t-md px-3 py-2 font-medium transition-colors border-t border-x ${
                    estaActiva
                      ? "bg-surface-container-lowest border-outline-variant text-primary shadow-sm"
                      : "border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      sec?.estado === "Aprobado"
                        ? "bg-secondary"
                        : tieneTexto
                        ? "bg-info"
                        : "bg-surface-variant"
                    }`}
                  />
                  <span>{s.titulo}</span>
                  {tieneTexto && (
                    <span className="text-[10px] text-on-surface-variant font-mono">({sec.conteoPalabras}p)</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Editor Activo de la Sección Seleccionada */}
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            {(() => {
              const sec = secciones[seccionActiva] ?? {
                codigoSeccion: seccionActiva,
                tituloSeccion: seccionActiva,
                contenido: "",
                estado: "Vacio",
                conteoPalabras: 0,
              };

              return (
                <div className="flex flex-col flex-1 gap-3">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                    <div>
                      <h3 className="text-base font-bold text-on-surface">{sec.tituloSeccion}</h3>
                      <p className="text-xs text-on-surface-variant">
                        Estado:{" "}
                        <span
                          className={`font-semibold rounded px-1.5 py-0.5 text-[10px] ${
                            sec.estado === "Aprobado"
                              ? "bg-success-container text-on-success-container"
                              : sec.estado === "Generado"
                              ? "bg-info-container text-on-info-container"
                              : sec.estado === "Modificado"
                              ? "bg-warning-container text-on-warning-container"
                              : "bg-surface-container text-on-surface-variant"
                          }`}
                        >
                          {sec.estado}
                        </span>{" "}
                        | {sec.conteoPalabras} palabras
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Boton
                        variante="secundario"
                        className="text-xs py-1 px-2.5"
                        onClick={() => {
                          setSeccionObjetivo(sec.codigoSeccion);
                          void redactarSeccionConIa(sec.codigoSeccion);
                        }}
                      >
                        ⚡ Redactar con IA
                      </Boton>
                      <Boton
                        variante={sec.estado === "Aprobado" ? "secundario" : "primario"}
                        className="text-xs py-1 px-2.5"
                        onClick={() => alternarAprobacionSeccion(sec.codigoSeccion)}
                      >
                        {sec.estado === "Aprobado" ? "Desmarcar Aprobado" : "✓ Aprobar Sección"}
                      </Boton>
                    </div>
                  </div>

                  {/* Observaciones del Asistente si existen */}
                  {sec.observacionesIA && (
                    <div className="rounded-lg border border-warning/20 bg-warning-container p-3 text-sm text-on-warning-container">
                      <strong>Recomendación IA:</strong> {sec.observacionesIA}
                    </div>
                  )}

                  {/* Área de Edición Directa */}
                  <div className="flex-1 flex flex-col">
                    <textarea
                      value={sec.contenido}
                      onChange={(e) => actualizarSeccion(sec.codigoSeccion, e.target.value, "Modificado")}
                      placeholder={`El contenido de la sección "${sec.tituloSeccion}" aparecerá aquí cuando el asistente la redacte, o puedes redactarla directamente...`}
                      className="w-full flex-1 rounded-md border border-outline-variant p-3 text-xs font-sans text-on-surface leading-relaxed focus:border-primary-fixed-dim focus:outline-none focus:ring-1 focus:ring-primary min-h-[300px]"
                    />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Modal para ingresar Idea Personalizada */}
      {mostrarModalIdeaPropia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-lg bg-surface-container-lowest p-5 shadow-lg border border-outline-variant space-y-4">
            <h3 className="text-base font-bold text-on-surface">Definir Idea de Proyecto Personalizada</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-on-surface block mb-1">Título Tentativo:</label>
                <input
                  type="text"
                  value={ideaPersonalizadaTitulo}
                  onChange={(e) => setIdeaPersonalizadaTitulo(e.target.value)}
                  placeholder="Ej: Plataforma de Analítica Predictiva para Cultivos..."
                  className={claseEntrada}
                />
              </div>
              <div>
                <label className="font-medium text-on-surface block mb-1">Descripción y Alcance:</label>
                <textarea
                  rows={3}
                  value={ideaPersonalizadaDesc}
                  onChange={(e) => setIdeaPersonalizadaDesc(e.target.value)}
                  placeholder="Describe brevemente el problema, la propuesta y la solución esperada..."
                  className={claseEntrada}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant">
              <Boton
                variante="secundario"
                onClick={() => setMostrarModalIdeaPropia(false)}
                className="text-xs py-1.5 px-3"
              >
                Cancelar
              </Boton>
              <Boton
                disabled={!ideaPersonalizadaTitulo.trim()}
                onClick={() => {
                  setIdeaPersonalizada(ideaPersonalizadaTitulo.trim(), ideaPersonalizadaDesc.trim());
                  setMostrarModalIdeaPropia(false);
                }}
                className="text-xs py-1.5 px-3"
              >
                Establecer en Lienzo
              </Boton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
