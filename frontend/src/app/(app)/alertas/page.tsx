"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Cargando, Encabezado, EstadoError, EstadoVacio, Tabla, type Columna } from "@/components/ui";
import { api } from "@/lib/api";
import { fechaCorta } from "@/lib/formato";

type Alerta = {
  hitoId: number;
  titulo: string;
  fechaLimite: string;
  estado: string;
  proyectoId: number;
  codigo: string | null;
  proyecto: string;
  programa: string | null;
  responsable: string | null;
};

/** HU-18 CA-4: "Mis alertas", hitos próximos (30 días) y vencidos de mis proyectos. */
export default function MisAlertas() {
  const alertas = useQuery({ queryKey: ["mis-alertas"], queryFn: () => api<Alerta[]>("/alertas/pendientes") });

  const columnas: Columna<Alerta>[] = [
    { titulo: "Fecha límite", className: "whitespace-nowrap", celda: (a) => fechaCorta(a.fechaLimite) },
    {
      titulo: "Estado",
      celda: (a) => (
        <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${a.estado === "Vencido" ? "bg-error-container text-on-error-container" : "bg-warning-container text-on-warning-container"}`}>
          {a.estado === "Vencido" ? "Vencido" : "Próximo"}
        </span>
      ),
    },
    { titulo: "Hito", celda: (a) => a.titulo },
    {
      titulo: "Proyecto",
      celda: (a) => <Link href={`/proyectos/${a.proyectoId}`} className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{a.codigo ?? "Proyecto"} · {a.proyecto}</Link>,
    },
    { titulo: "Responsable", celda: (a) => a.responsable ?? "—" },
  ];

  return (
    <>
      <Encabezado titulo="Mis alertas" descripcion="Consulta los hitos próximos y vencidos de los proyectos que tienes asignados." />
      {alertas.isPending ? (
        <Cargando />
      ) : alertas.isError ? (
        <EstadoError mensaje={alertas.error.message} onReintentar={() => alertas.refetch()} />
      ) : alertas.data.length === 0 ? (
        <EstadoVacio titulo="No tiene hitos próximos ni vencidos" descripcion="Si un hito se acerca a su fecha límite o se vence, lo verás en esta lista." />
      ) : (
        <Tabla columnas={columnas} filas={alertas.data} clave={(a) => a.hitoId} />
      )}
    </>
  );
}
