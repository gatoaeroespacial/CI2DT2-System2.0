"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Boton, Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio } from "@/components/ui";
import { api } from "@/lib/api";

type ProgramaResumen = {
  id: number;
  nombre: string;
  descripcion: string | null;
  coordinador: string | null;
  integrantesVigentes: number;
};

/** HU-06: programas del centro con su Coordinador vigente. */
export default function Programas() {
  const [busqueda, setBusqueda] = useState("");
  const programas = useQuery({ queryKey: ["programas"], queryFn: () => api<ProgramaResumen[]>("/programas") });
  const lista = programas.data ?? [];
  const termino = normalizar(busqueda.trim());
  const filtrados = lista.filter((programa) =>
    [programa.nombre, programa.descripcion, programa.coordinador]
      .some((texto) => normalizar(texto ?? "").includes(termino)),
  );

  return (
    <>
      <Encabezado titulo="Programas" descripcion="Consulta los programas del centro y revisa quién los coordina y cuántas personas participan." />
      {programas.isPending ? (
        <Cargando />
      ) : programas.isError ? (
        <EstadoError mensaje={programas.error.message} onReintentar={() => programas.refetch()} />
      ) : (
        <div className="flex flex-col gap-6">
          {lista.length === 0 ? (
            <EstadoVacio titulo="No hay programas registrados" descripcion="Cuando haya programas disponibles, aparecerán aquí para que puedas consultar su información." />
          ) : (
            <>
              <section aria-label="Buscar programas" className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-5">
                <label htmlFor="buscar-programas" className="mb-1.5 block text-sm font-semibold text-on-surface">Buscar un programa</label>
                <p id="ayuda-buscar-programas" className="mb-3 text-sm text-on-surface-variant">
                  Escribe el nombre, la descripción o el nombre del coordinador.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="buscar-programas"
                    type="search"
                    className={claseEntrada}
                    placeholder="Ej. investigación en salud"
                    aria-describedby="ayuda-buscar-programas"
                    value={busqueda}
                    onChange={(evento) => setBusqueda(evento.target.value)}
                  />
                  {busqueda && (
                    <Boton variante="secundario" onClick={() => setBusqueda("")}>
                      Limpiar búsqueda
                    </Boton>
                  )}
                </div>
              </section>

              <p role="status" aria-live="polite" className="text-sm font-medium text-on-surface-variant">
                {filtrados.length} {filtrados.length === 1 ? "programa encontrado" : "programas encontrados"}
              </p>

              {filtrados.length === 0 ? (
                <EstadoVacio
                  titulo="No encontramos programas con esa búsqueda"
                  descripcion="Prueba con otro nombre, una palabra de la descripción o el nombre del coordinador."
                />
              ) : (
                <ul aria-label="Programas del centro" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filtrados.map((programa) => (
                    <li key={programa.id}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                        <div aria-hidden="true" className="h-1 bg-gradient-to-r from-primary to-secondary" />
                        <div className="flex flex-1 flex-col p-5">
                          <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                            <Link
                              href={`/programas/${programa.id}`}
                              className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              {programa.nombre}
                            </Link>
                          </h2>
                          <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-relaxed text-on-surface-variant">
                            {programa.descripcion || "Este programa todavía no tiene una descripción."}
                          </p>

                          <dl className="mt-5 flex flex-col gap-3 border-t border-outline-variant/50 pt-4">
                            <div>
                              <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Coordinador vigente</dt>
                              <dd className="mt-1 text-sm font-medium text-on-surface">
                                {programa.coordinador || "Sin coordinador asignado"}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <dt className="text-sm text-on-surface-variant">Integrantes vigentes</dt>
                              <dd className="rounded-full bg-primary-fixed px-3 py-1 text-sm font-semibold text-on-primary-fixed">
                                {programa.integrantesVigentes}
                              </dd>
                            </div>
                          </dl>

                          <div className="mt-auto pt-5">
                            <Link
                              href={`/programas/${programa.id}`}
                              aria-label={`Ver los detalles del programa ${programa.nombre}`}
                              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              Ver programa <span aria-hidden="true">→</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}
