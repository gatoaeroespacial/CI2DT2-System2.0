"use client";

import { startTransition, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Boton, Encabezado } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { Markdown } from "@/components/markdown";

type Mensaje = { id: number; autor: "usuario" | "asistente"; texto: string };
type RespuestaAsistente = { respuesta: string };
type SolicitudAsistente = {
  pregunta: string;
  resumenConversacion: string;
  historialReciente: { rol: "usuario" | "asistente"; texto: string }[];
};

const MAXIMO_MENSAJES_VISIBLES = 100;
const MAXIMO_MENSAJES_RECIENTES = 8;
const MAXIMO_RESUMEN = 2000;

export default function AsistentePage() {
  const usuario = useAuth((estado) => estado.usuario);
  const [pregunta, setPregunta] = useState("");
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargando, setCargando] = useState(false);
  const [chatUsuarioId, setChatUsuarioId] = useState<number | null>(null);
  const [errorAlmacenamiento, setErrorAlmacenamiento] = useState<string | null>(null);
  const finalMensajesRef = useRef<HTMLDivElement>(null);
  const mensajesRef = useRef<Mensaje[]>([]);
  const siguienteIdRef = useRef(0);
  const usuarioCargadoRef = useRef<number | null>(null);
  const chatListo = usuario?.id === chatUsuarioId;
  const rolesUsuario = usuario?.roles.slice().sort().join(",") ?? "";
  const claveAlmacenamiento = usuario ? `ci2dt2-asistente-v1:${usuario.id}:${rolesUsuario}` : null;
  const sugerencias = usuario?.roles.some((rol) => rol === "Admin" || rol === "Director")
    ? [
        "¿Cuántos proyectos hay en ejecución?",
        "¿Qué convocatorias están abiertas?",
        "¿Cuántos programas tiene el centro?",
        "¿Qué indicadores tienen semáforo rojo?",
      ]
    : ["Mis proyectos activos", "¿Cuántos proyectos tengo en ejecución?", "¿Qué programas tengo asociados?"];

  useEffect(() => {
    if (!usuario || !claveAlmacenamiento) return;

    usuarioCargadoRef.current = null;
    try {
      const guardado = localStorage.getItem(claveAlmacenamiento);
      const parsed: unknown = guardado ? JSON.parse(guardado) : [];
      const restaurados = Array.isArray(parsed)
        ? parsed.filter(esMensaje).slice(-MAXIMO_MENSAJES_VISIBLES)
        : [];
      mensajesRef.current = restaurados;
      siguienteIdRef.current = restaurados.reduce((mayor, mensaje) => Math.max(mayor, mensaje.id), 0);
      startTransition(() => {
        setMensajes(restaurados);
        setChatUsuarioId(usuario.id);
        setErrorAlmacenamiento(null);
      });
      usuarioCargadoRef.current = usuario.id;
    } catch {
      mensajesRef.current = [];
      startTransition(() => {
        setMensajes([]);
        setChatUsuarioId(usuario.id);
        setErrorAlmacenamiento("No pude recuperar el historial guardado en este navegador.");
      });
      usuarioCargadoRef.current = usuario.id;
    }
  }, [usuario, claveAlmacenamiento]);

  useEffect(() => {
    finalMensajesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, cargando]);

  function guardarMensajes(nuevosMensajes: Mensaje[]) {
    const acotados = nuevosMensajes.slice(-MAXIMO_MENSAJES_VISIBLES);
    mensajesRef.current = acotados;
    startTransition(() => setMensajes(acotados));
    if (!claveAlmacenamiento || usuarioCargadoRef.current !== usuario?.id) return;

    try {
      localStorage.setItem(claveAlmacenamiento, JSON.stringify(acotados));
      setErrorAlmacenamiento(null);
    } catch {
      setErrorAlmacenamiento("No pude guardar el historial. Revisa el espacio disponible en este navegador.");
    }
  }

  function agregarMensaje(mensaje: Mensaje) {
    guardarMensajes([...mensajesRef.current, mensaje]);
  }

  function iniciarNuevoChat() {
    guardarMensajes([]);
    if (claveAlmacenamiento) {
      try {
        localStorage.removeItem(claveAlmacenamiento);
      } catch {
        setErrorAlmacenamiento("No pude limpiar el historial guardado en este navegador.");
      }
    }
  }

  async function enviar(texto: string) {
    const valor = texto.trim();
    if (!valor || cargando || !chatListo) return;

    setPregunta("");
    const historial = mensajesRef.current;
    const inicioBuffer = Math.max(0, historial.length - MAXIMO_MENSAJES_RECIENTES);
    const resumenCompleto = historial
      .slice(0, inicioBuffer)
      .map((mensaje) => `${mensaje.autor === "usuario" ? "Usuario" : "Asistente"}: ${mensaje.texto.slice(0, 180)}`)
      .join("\n");
    const resumenConversacion = resumenCompleto.length > MAXIMO_RESUMEN
      ? resumenCompleto.slice(-MAXIMO_RESUMEN)
      : resumenCompleto;
    const historialReciente = historial.slice(-MAXIMO_MENSAJES_RECIENTES).map((mensaje) => ({
      rol: mensaje.autor,
      texto: mensaje.texto,
    }));
    siguienteIdRef.current += 1;
    agregarMensaje({ id: siguienteIdRef.current, autor: "usuario", texto: valor });
    setCargando(true);
    try {
      const solicitud: SolicitudAsistente = { pregunta: valor, resumenConversacion, historialReciente };
      const respuesta = await api<RespuestaAsistente>("/asistente/consultas", json("POST", solicitud));
      siguienteIdRef.current += 1;
      agregarMensaje({ id: siguienteIdRef.current, autor: "asistente", texto: respuesta.respuesta });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "No fue posible consultar al asistente.";
      siguienteIdRef.current += 1;
      agregarMensaje({ id: siguienteIdRef.current, autor: "asistente", texto: mensaje });
    } finally {
      setCargando(false);
    }
  }

  function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void enviar(pregunta);
  }

  function manejarTecla(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();
      void enviar(pregunta);
    }
  }

  return (
    <section className="mx-auto flex h-full min-h-0 w-full max-w-4xl flex-col">
      <Encabezado titulo="Asistente IA" descripcion="Haz preguntas en lenguaje natural sobre la información del centro disponible para tu rol.">
        <Boton variante="secundario" onClick={iniciarNuevoChat} disabled={!chatListo || cargando}>
          Nuevo chat
        </Boton>
      </Encabezado>
      {errorAlmacenamiento && <p role="alert" className="mb-3 rounded-lg bg-warning-container px-3 py-2 text-sm text-on-warning-container">{errorAlmacenamiento}</p>}
      <div role="log" aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pb-6">
        {!chatListo ? (
          <p role="status" className="m-auto text-sm text-on-surface-variant">Recuperando tu conversación…</p>
        ) : mensajes.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary-fixed/40 text-2xl text-primary" aria-hidden="true">
              ✦
            </div>
            <h2 className="font-headline-md text-headline-md font-semibold text-on-surface">Hola, ¿qué quieres consultar?</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-on-surface-variant">
              Puedes empezar con una de estas preguntas o escribir la tuya.
            </p>
            <div className="mt-7 flex max-w-2xl flex-wrap justify-center gap-2">
              {sugerencias.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  disabled={cargando}
                  onClick={() => void enviar(sugerencia)}
                  className="min-h-11 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-left text-sm font-medium text-on-surface shadow-sm transition-colors hover:border-primary hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sugerencia}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 px-2 pt-4">
            {mensajes.map((mensaje) => (
              <div
                key={mensaje.id}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  mensaje.autor === "usuario"
                    ? "ml-auto bg-primary-container text-on-primary"
                    : "mr-auto border border-outline-variant/60 bg-surface-container-lowest text-on-surface shadow-sm"
                }`}
              >
                {mensaje.autor === "usuario" ? (
                  <div className="whitespace-pre-wrap">{mensaje.texto}</div>
                ) : (
                  <Markdown contenido={mensaje.texto} />
                )}
              </div>
            ))}
            {cargando && (
              <p role="status" className="mr-auto flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface-variant">
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                Estoy revisando la información para ti…
              </p>
            )}
          </div>
        )}
        <div ref={finalMensajesRef} aria-hidden="true" />
      </div>
      <form onSubmit={enviarFormulario} className="mx-auto w-full max-w-3xl shrink-0 rounded-xl border border-outline-variant bg-surface-container-lowest p-3 shadow-sm">
        <label htmlFor="pregunta-asistente" className="sr-only">
          Escribe una consulta
        </label>
        <div className="flex items-end gap-3">
          <textarea
            id="pregunta-asistente"
            rows={1}
            maxLength={500}
            aria-describedby="ayuda-pregunta-asistente"
            value={pregunta}
            onChange={(evento) => setPregunta(evento.target.value)}
            onKeyDown={manejarTecla}
            placeholder="Pregunta lo que quieras saber…"
            className="max-h-32 min-h-11 flex-1 resize-y rounded-lg bg-transparent px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <Boton type="submit" disabled={!chatListo || cargando || !pregunta.trim()}>
            {cargando ? "Enviando…" : "Enviar"}
          </Boton>
        </div>
        <p id="ayuda-pregunta-asistente" className="px-3 pb-1 text-sm leading-relaxed text-on-surface-variant">Las respuestas solo usan información autorizada para tu rol. Pulsa Enter para enviar o Mayús + Enter para escribir en otra línea.</p>
      </form>
    </section>
  );
}

function esMensaje(valor: unknown): valor is Mensaje {
  if (!valor || typeof valor !== "object") return false;
  const mensaje = valor as Partial<Mensaje>;
  return typeof mensaje.id === "number" &&
    (mensaje.autor === "usuario" || mensaje.autor === "asistente") &&
    typeof mensaje.texto === "string";
}
