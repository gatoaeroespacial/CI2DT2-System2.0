"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ConfirmacionAccion } from "@/components/confirmacion-accion";
import { Boton, Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio, Tabla, type Columna } from "@/components/ui";
import { api } from "@/lib/api";
import type { Pagina } from "@/lib/consultas";
import type { Aliado } from "./formulario-aliado";

/** HU-07: catálogo de aliados con búsqueda por nombre o NIT. */
export default function Aliados() {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState({ busqueda: "", pagina: 1 });
  const queryClient = useQueryClient();

  const consulta = useQuery({
    queryKey: ["aliados", filtro],
    queryFn: () => api<Pagina<Aliado>>(`/aliados?busqueda=${encodeURIComponent(filtro.busqueda)}&pagina=${filtro.pagina}`),
    placeholderData: keepPreviousData,
  });

  const eliminar = useMutation({
    mutationFn: (a: Aliado) => api(`/aliados/${a.id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Aliado eliminado");
      queryClient.invalidateQueries({ queryKey: ["aliados"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    setFiltro({ busqueda: busqueda.trim(), pagina: 1 });
  };

  const columnas: Columna<Aliado>[] = [
    { titulo: "Nombre", celda: (a) => a.nombre },
    { titulo: "Tipo", celda: (a) => a.tipoAliado },
    { titulo: "NIT", celda: (a) => a.nit ?? "—" },
    { titulo: "País / ciudad", celda: (a) => [a.pais, a.ciudad].filter(Boolean).join(" · ") || "—" },
    { titulo: "Correo", celda: (a) => a.email },
    {
      titulo: "Acciones",
      className: "whitespace-nowrap",
      celda: (a) => (
        <div className="flex gap-2">
          <Link href={`/aliados/${a.id}`} className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Editar
          </Link>
          <ConfirmacionAccion
            etiqueta="Eliminar"
            titulo={`Eliminar a ${a.nombre}`}
            descripcion="El aliado se quitará del catálogo. Esta acción no se puede deshacer."
            textoConfirmar="Sí, eliminar aliado"
            disabled={eliminar.isPending}
            onConfirmar={() => eliminar.mutate(a)}
          />
        </div>
      ),
    },
  ];

  const datos = consulta.data;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.tamanoPagina)) : 1;

  return (
    <>
      <Encabezado titulo="Aliados" descripcion="Busca y administra las instituciones y organizaciones vinculadas con el centro.">
        <Link href="/aliados/nuevo" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container">
          Nuevo aliado
        </Link>
      </Encabezado>
      <form onSubmit={buscar} role="search" className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="buscar-aliado" className="mb-1.5 block text-sm font-semibold text-on-surface">Buscar aliado por nombre o NIT</label>
          <input id="buscar-aliado" placeholder="Ej. Universidad o número de identificación" className={claseEntrada}
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <Boton type="submit" variante="secundario">
          Buscar
        </Boton>
      </form>
      {consulta.isPending ? (
        <Cargando />
      ) : consulta.isError ? (
        <EstadoError mensaje={consulta.error.message} onReintentar={() => consulta.refetch()} />
      ) : datos!.items.length === 0 ? (
        <EstadoVacio titulo="No hay aliados registrados" descripcion="Registre el primero con el botón Nuevo aliado." />
      ) : (
        <>
          <Tabla columnas={columnas} filas={datos!.items} clave={(a) => a.id} />
          <nav aria-label="Paginación" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <span>
              {datos!.total} aliado(s) · Página {datos!.paginaActual} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <Boton variante="secundario" disabled={filtro.pagina <= 1} onClick={() => setFiltro((f) => ({ ...f, pagina: f.pagina - 1 }))}>
                Anterior
              </Boton>
              <Boton variante="secundario" disabled={filtro.pagina >= totalPaginas} onClick={() => setFiltro((f) => ({ ...f, pagina: f.pagina + 1 }))}>
                Siguiente
              </Boton>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
