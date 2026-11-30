"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ConfirmacionAccion } from "@/components/confirmacion-accion";
import { Boton, Cargando, Encabezado, EstadoError } from "@/components/ui";
import { api, json } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { fechaCorta, formatoMonto } from "@/lib/formato";
import { ROLES, tieneAlgunRol } from "@/lib/roles";
import { Documentos } from "../../proyectos/[id]/documentos";
import { FormularioConvocatoria, type Convocatoria } from "../formulario-convocatoria";

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-on-surface-variant">{etiqueta}</dt>
      <dd className="mt-1 text-sm leading-relaxed text-on-surface">{children}</dd>
    </div>
  );
}

/** HU-15: detalle de la convocatoria, edición y términos de referencia adjuntos. */
export default function DetalleConvocatoria() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const roles = useAuth((s) => s.usuario?.roles ?? []);
  const gestiona = tieneAlgunRol(roles, [ROLES.Administrador, ROLES.Director, ROLES.Coordinador]);
  const [editando, setEditando] = useState(false);
  const convocatoria = useQuery({ queryKey: ["convocatoria", id], queryFn: () => api<Convocatoria>(`/convocatorias/${id}`) });

  if (convocatoria.isPending) return <Cargando />;
  if (convocatoria.isError) return <EstadoError mensaje={convocatoria.error.message} onReintentar={() => convocatoria.refetch()} />;
  const c = convocatoria.data;

  const eliminar = async () => {
    try {
      await api(`/convocatorias/${id}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: ["convocatorias"] });
      toast.success("Convocatoria eliminada");
      router.push("/convocatorias");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No fue posible eliminarla.");
    }
  };

  return (
    <>
      <Encabezado titulo={c.nombre} descripcion="Consulta los datos y documentos de esta convocatoria, o actualiza su información.">
        <Link href="/convocatorias" className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">← Volver a convocatorias</Link>
      </Encabezado>
      {editando ? (
        <FormularioConvocatoria
          inicial={c}
          textoGuardar="Guardar cambios"
          onCancelar={() => setEditando(false)}
          onGuardar={async (cuerpo) => {
            await api(`/convocatorias/${id}`, json("PUT", cuerpo));
            await queryClient.invalidateQueries({ queryKey: ["convocatoria", id] });
            await queryClient.invalidateQueries({ queryKey: ["convocatorias"] });
            toast.success("Cambios guardados");
            setEditando(false);
          }}
        />
      ) : (
        <section className="mb-6 flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-sm">
          <dl className="grid gap-4 md:grid-cols-3">
            <Dato etiqueta="Estado">{c.estado}</Dato>
            <Dato etiqueta="Tipo">{c.tipoConvocatoria}</Dato>
            <Dato etiqueta="Número">{c.numero ?? "—"}</Dato>
            <Dato etiqueta="Entidad convocante">{c.entidadConvocante ?? "—"}</Dato>
            <Dato etiqueta="Plataforma de radicación">{c.plataforma}</Dato>
            <Dato etiqueta="Monto máximo">{formatoMonto(c.montoMaximo, c.moneda)}</Dato>
            <Dato etiqueta="Apertura">{fechaCorta(c.fechaApertura)}</Dato>
            <Dato etiqueta="Cierre">{fechaCorta(c.fechaCierre)}</Dato>
            <Dato etiqueta="Términos de referencia">
              {c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4 hover:text-secondary">Abrir enlace</a> : "—"}
            </Dato>
          </dl>
          {gestiona && (
            <div className="flex gap-3">
              <Boton variante="secundario" onClick={() => setEditando(true)}>Editar</Boton>
              <ConfirmacionAccion
                etiqueta="Eliminar"
                titulo="Eliminar convocatoria"
                descripcion={`Se eliminará “${c.nombre}” del catálogo. Esta acción no se puede deshacer.`}
                textoConfirmar="Sí, eliminar convocatoria"
                onConfirmar={() => void eliminar()}
              />
            </div>
          )}
        </section>
      )}
      {gestiona && (
        <>
          <h2 className="mb-3 font-headline-sm text-headline-sm font-semibold text-on-surface">Documentos (términos de referencia)</h2>
          <Documentos proyectoId={c.id} entidadTipo="Convocatoria" permisos={{ puedeGestionarDocumentos: true }} />
        </>
      )}
    </>
  );
}
