"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Autocompletar, buscarAliados, ErrorFormulario, ReglasContrasena } from "@/components/controles";
import { Boton, Campo, claseEntrada } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { esquemaUsuario, esquemaUsuarioNuevo, TIPOS_DOCUMENTO, type DatosUsuario } from "@/lib/esquemas";
import { ROLES, TODOS_LOS_ROLES } from "@/lib/roles";
import type { UsuarioDetalle } from "./tipos";

const vacio: DatosUsuario = {
  nombres: "",
  apellidos: "",
  tipoDocumento: "",
  numeroDocumento: "",
  email: "",
  telefono: "",
  cargo: "",
  dependencia: "",
  cvLacUrl: "",
  orcid: "",
  aliadoId: "",
  roles: [],
  contrasena: "",
};

export function aFormulario(u: UsuarioDetalle): DatosUsuario {
  return {
    nombres: u.nombres,
    apellidos: u.apellidos,
    tipoDocumento: (u.tipoDocumento ?? "") as DatosUsuario["tipoDocumento"],
    numeroDocumento: u.numeroDocumento ?? "",
    email: u.email,
    telefono: u.telefono ?? "",
    cargo: u.cargo ?? "",
    dependencia: u.dependencia ?? "",
    cvLacUrl: u.cvLacUrl ?? "",
    orcid: u.orcid ?? "",
    aliadoId: u.aliadoId ? String(u.aliadoId) : "",
    roles: u.roles,
    contrasena: "",
  };
}

type CampoTexto = Exclude<keyof DatosUsuario, "roles" | "tipoDocumento" | "aliadoId" | "contrasena">;

/**
 * Formulario de creación y edición de usuarios (HU-04). Al crear, el Administrador define la
 * contraseña inicial; nunca se muestra después ni se envía por correo.
 */
export function FormularioUsuario({
  inicial,
  nombreAliado,
  textoGuardar,
  onGuardar,
}: {
  inicial?: DatosUsuario;
  nombreAliado?: string;
  textoGuardar: string;
  onGuardar: (datos: DatosUsuario) => Promise<void>;
}) {
  const esNuevo = !inicial;
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosUsuario>({
    resolver: zodResolver(esNuevo ? esquemaUsuarioNuevo : esquemaUsuario),
    defaultValues: inicial ?? vacio,
  });

  const esExterno = useWatch({ control, name: "roles" }).includes(ROLES.Externo);
  const contrasena = useWatch({ control, name: "contrasena" });

  const enviar = handleSubmit(async (datos) => {
    try {
      await onGuardar(datos);
    } catch (e) {
      if (!(e instanceof ApiError)) {
        setError("root", { message: "No fue posible conectar con el servidor. Intente nuevamente." });
        return;
      }
      // Errores de validación del servidor asociados a cada campo.
      for (const [campo, mensajes] of Object.entries(e.errores ?? {})) {
        if (campo in vacio) setError(campo as keyof DatosUsuario, { message: mensajes[0] });
      }
      setError("root", { message: e.message });
    }
  });

  const texto = (campo: CampoTexto, etiqueta: string, opciones: { obligatorio?: boolean; tipo?: string; ayuda?: string } = {}) => (
    <Campo id={campo} etiqueta={etiqueta} error={errors[campo]?.message} obligatorio={opciones.obligatorio}>
      <input
        id={campo}
        type={opciones.tipo ?? "text"}
        placeholder={opciones.ayuda}
        className={claseEntrada}
        aria-invalid={!!errors[campo]}
        aria-describedby={errors[campo] ? `${campo}-error` : undefined}
        {...register(campo)}
      />
    </Campo>
  );

  return (
    <form onSubmit={enviar} noValidate className="flex max-w-3xl flex-col gap-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
      <ErrorFormulario mensaje={errors.root?.message} />

      <fieldset className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 p-4 sm:p-5">
        <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Identificación y contacto</legend>
        <div className="grid gap-4 md:grid-cols-2">
          {texto("nombres", "Nombres", { obligatorio: true })}
          {texto("apellidos", "Apellidos", { obligatorio: true })}
          <Campo id="tipoDocumento" etiqueta="Tipo de documento" error={errors.tipoDocumento?.message}>
            <select id="tipoDocumento" className={claseEntrada} {...register("tipoDocumento")}>
              <option value="">Sin especificar</option>
              {TIPOS_DOCUMENTO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Campo>
          {texto("numeroDocumento", "Número de documento")}
          {texto("email", "Correo", { obligatorio: true, tipo: "email" })}
          {texto("telefono", "Teléfono")}
          {texto("cargo", "Cargo")}
          {texto("dependencia", "Dependencia")}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 p-4 sm:p-5">
        <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Información profesional</legend>
        <p className="text-sm leading-relaxed text-on-surface-variant">Estos datos son opcionales y ayudan a identificar la trayectoria de la persona.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {texto("cvLacUrl", "Enlace a CvLAC", { tipo: "url", ayuda: "https://scienti.minciencias.gov.co/cvlac/…" })}
          {texto("orcid", "ORCID", { ayuda: "0000-0000-0000-000X" })}
        </div>
      </fieldset>

      <fieldset aria-describedby={errors.roles ? "roles-ayuda roles-error" : "roles-ayuda"} className="rounded-xl border border-outline-variant/60 p-4 sm:p-5">
        <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">
          Roles y acceso <span className="text-error">*</span>
        </legend>
        <p id="roles-ayuda" className="mt-1 text-sm leading-relaxed text-on-surface-variant">Los roles determinan qué apartados puede consultar y administrar esta persona.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TODOS_LOS_ROLES.map((rol) => (
            <label key={rol} className="flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant/60 px-3 text-sm text-on-surface hover:bg-surface-container-low">
              <input type="checkbox" value={rol} className="h-5 w-5 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" {...register("roles")} />
              {rol}
            </label>
          ))}
        </div>
        {errors.roles && (
          <p id="roles-error" role="alert" className="mt-2 text-sm font-medium text-error">
            {errors.roles.message}
          </p>
        )}
      </fieldset>

      {esExterno && (
        <fieldset className="rounded-xl border border-outline-variant/60 p-4 sm:p-5">
          <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Vinculación externa</legend>
          <p id="ayuda-aliado" className="mb-3 text-sm leading-relaxed text-on-surface-variant">Selecciona la organización que representa esta persona.</p>
          <Campo id="aliadoId" etiqueta="Aliado que representa" error={errors.aliadoId?.message} obligatorio>
            <Controller
              control={control}
              name="aliadoId"
              render={({ field }) => (
                <Autocompletar
                  id="aliadoId"
                  valor={field.value}
                  etiquetaInicial={nombreAliado}
                  onCambio={(id) => field.onChange(id)}
                  buscar={buscarAliados}
                  claveConsulta="buscar-aliados"
                  invalido={!!errors.aliadoId}
                  aria-describedby={`ayuda-aliado${errors.aliadoId ? " aliadoId-error" : ""}`}
                  accionExtra={
                    <Link href="/aliados/nuevo" target="_blank" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4 hover:text-secondary">
                      + Registrar un aliado nuevo
                    </Link>
                  }
                />
              )}
            />
          </Campo>
        </fieldset>
      )}

      {esNuevo && (
        <fieldset className="rounded-xl border border-outline-variant/60 p-4 sm:p-5">
          <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Acceso a la plataforma</legend>
          <p className="mb-3 text-sm leading-relaxed text-on-surface-variant">Define una contraseña inicial para que la persona pueda ingresar por primera vez.</p>
          <Campo id="contrasena" etiqueta="Contraseña inicial" error={errors.contrasena?.message} obligatorio>
          <input
            id="contrasena"
            type="password"
            autoComplete="new-password"
            className={claseEntrada}
            aria-invalid={!!errors.contrasena}
            aria-describedby="reglas-contrasena"
            {...register("contrasena")}
          />
          <ReglasContrasena valor={contrasena} id="reglas-contrasena" />
          </Campo>
        </fieldset>
      )}

      <div className="flex gap-3">
        <Boton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : textoGuardar}
        </Boton>
        <Link href="/usuarios" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
