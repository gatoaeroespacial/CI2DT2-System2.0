"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { ErrorFormulario } from "@/components/controles";
import { Boton, Campo, claseEntrada } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useCatalogos } from "@/lib/consultas";
import { esquemaAliado, type DatosAliado } from "@/lib/esquemas";

export type Aliado = {
  id: number;
  tipoAliadoId: number;
  tipoAliado: string;
  nombre: string;
  nit: string | null;
  pais: string | null;
  ciudad: string | null;
  sector: string | null;
  representanteLegal: string | null;
  email: string;
};

export const aFormularioAliado = (a: Aliado): DatosAliado => ({
  tipoAliadoId: String(a.tipoAliadoId),
  nombre: a.nombre,
  nit: a.nit ?? "",
  pais: a.pais ?? "",
  ciudad: a.ciudad ?? "",
  sector: a.sector ?? "",
  representanteLegal: a.representanteLegal ?? "",
  email: a.email,
});

const vacio: DatosAliado = {
  tipoAliadoId: "", nombre: "", nit: "", pais: "Colombia", ciudad: "", sector: "", representanteLegal: "", email: "",
};

/** Formulario del catálogo de aliados (HU-07): NIT con dígito de verificación para aliados colombianos. */
export function FormularioAliado({
  inicial,
  textoGuardar,
  onGuardar,
}: {
  inicial?: DatosAliado;
  textoGuardar: string;
  onGuardar: (datos: DatosAliado) => Promise<void>;
}) {
  const catalogos = useCatalogos();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DatosAliado>({ resolver: zodResolver(esquemaAliado), defaultValues: inicial ?? vacio });

  const enviar = handleSubmit(async (datos) => {
    try {
      await onGuardar(datos);
    } catch (e) {
      if (!(e instanceof ApiError)) {
        setError("root", { message: "No fue posible conectar con el servidor. Intente nuevamente." });
        return;
      }
      for (const [campo, mensajes] of Object.entries(e.errores ?? {})) {
        if (campo in vacio) setError(campo as keyof DatosAliado, { message: mensajes[0] });
      }
      setError("root", { message: e.message });
    }
  });

  const texto = (campo: keyof DatosAliado, etiqueta: string, obligatorio = false, ayuda?: string) => (
    <Campo id={campo} etiqueta={etiqueta} error={errors[campo]?.message} obligatorio={obligatorio}>
      <input id={campo} type={campo === "email" ? "email" : "text"} className={claseEntrada} placeholder={ayuda} aria-invalid={!!errors[campo]} {...register(campo)} />
    </Campo>
  );

  return (
    <form onSubmit={enviar} noValidate className="flex max-w-3xl flex-col gap-6 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
      <ErrorFormulario mensaje={errors.root?.message} />
      <fieldset className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 p-4 sm:p-5">
        <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Datos de la organización</legend>
        <p className="text-sm leading-relaxed text-on-surface-variant">Identifica a la institución y el tipo de relación que tiene con el centro.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {texto("nombre", "Nombre", true)}
          <Campo id="tipoAliadoId" etiqueta="Tipo de aliado" error={errors.tipoAliadoId?.message} obligatorio>
            <select id="tipoAliadoId" className={claseEntrada} aria-invalid={!!errors.tipoAliadoId} {...register("tipoAliadoId")}>
              <option value="">Seleccione…</option>
              {catalogos.data?.tiposAliado.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </Campo>
          {texto("nit", "NIT", false, "Ej. 890800128-6 (requerido para organizaciones colombianas)")}
          {texto("sector", "Sector")}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 p-4 sm:p-5">
        <legend className="px-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Ubicación y contacto</legend>
        <div className="grid gap-4 md:grid-cols-2">
          {texto("pais", "País", true)}
          {texto("ciudad", "Ciudad")}
          {texto("representanteLegal", "Representante legal")}
          {texto("email", "Correo", true)}
        </div>
      </fieldset>
      <div className="flex gap-3">
        <Boton type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : textoGuardar}
        </Boton>
        <Link href="/aliados" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
