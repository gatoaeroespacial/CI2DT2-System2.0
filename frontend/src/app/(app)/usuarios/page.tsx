"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ConfirmacionAccion } from "@/components/confirmacion-accion";
import { Boton, Cargando, claseEntrada, Encabezado, EstadoError, EstadoVacio, Tabla, type Columna } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { TODOS_LOS_ROLES } from "@/lib/roles";
import type { Pagina, UsuarioListado } from "./tipos";

type Filtros = { busqueda: string; rol: string; estado: string; pagina: number };

export default function Usuarios() {
  const [filtros, setFiltros] = useState<Filtros>({ busqueda: "", rol: "", estado: "", pagina: 1 });
  const [busqueda, setBusqueda] = useState("");
  const usuarioActualId = useAuth((s) => s.usuario?.id);
  const queryClient = useQueryClient();

  const parametros = new URLSearchParams({ pagina: String(filtros.pagina) });
  if (filtros.busqueda) parametros.set("busqueda", filtros.busqueda);
  if (filtros.rol) parametros.set("rol", filtros.rol);
  if (filtros.estado) parametros.set("estado", filtros.estado);

  const consulta = useQuery({
    queryKey: ["usuarios", filtros],
    queryFn: () => api<Pagina<UsuarioListado>>(`/usuarios?${parametros}`),
    placeholderData: keepPreviousData,
  });

  const cambiarEstado = useMutation({
    mutationFn: (u: UsuarioListado) =>
      api(`/usuarios/${u.id}/estado`, { method: "PATCH", body: JSON.stringify({ tieneAcceso: !u.tieneAcceso }) }),
    onSuccess: (_, u) => {
      toast.success(u.tieneAcceso ? "Usuario desactivado" : "Usuario activado");
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    setFiltros((f) => ({ ...f, busqueda: busqueda.trim(), pagina: 1 }));
  };

  const columnas: Columna<UsuarioListado>[] = [
    { titulo: "Nombre", celda: (u) => `${u.nombres} ${u.apellidos}` },
    { titulo: "Correo", celda: (u) => u.email },
    { titulo: "Documento", visibleEnMovil: false, celda: (u) => (u.numeroDocumento ? `${u.tipoDocumento ?? ""} ${u.numeroDocumento}` : "—") },
    { titulo: "Roles", celda: (u) => u.roles.join(", ") },
    {
      titulo: "Estado",
      celda: (u) => (
        <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${u.tieneAcceso ? "bg-success-container text-on-success-container" : "bg-surface-container text-on-surface-variant"}`}>
          {u.tieneAcceso ? "Activo" : "Inactivo"}
        </span>
      ),
    },
    {
      titulo: "Acciones",
      className: "whitespace-nowrap",
      celda: (u) => (
        <div className="flex gap-2">
          <Link href={`/usuarios/${u.id}`} className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Editar
          </Link>
          {u.id !== usuarioActualId && (
            <ConfirmacionAccion
              etiqueta={u.tieneAcceso ? "Desactivar" : "Activar"}
              titulo={u.tieneAcceso ? `Desactivar el acceso de ${u.nombres} ${u.apellidos}` : `Activar el acceso de ${u.nombres} ${u.apellidos}`}
              descripcion={u.tieneAcceso
                ? "Esta persona ya no podrá iniciar sesión. Sus datos y su historial se conservarán."
                : "Esta persona podrá volver a iniciar sesión con su cuenta existente."}
              textoConfirmar={u.tieneAcceso ? "Sí, desactivar acceso" : "Sí, activar acceso"}
              peligro={u.tieneAcceso}
              disabled={cambiarEstado.isPending}
              onConfirmar={() => cambiarEstado.mutate(u)}
            />
          )}
        </div>
      ),
    },
  ];

  const datos = consulta.data;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.tamanoPagina)) : 1;

  return (
    <>
      <Encabezado titulo="Usuarios" descripcion="Busca cuentas, revisa sus permisos y administra quién puede ingresar a la plataforma.">
        <Link href="/usuarios/nuevo" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container">
          Nuevo usuario
        </Link>
      </Encabezado>

      <form onSubmit={buscar} className="mb-5 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1fr)_minmax(12rem,auto)_minmax(12rem,auto)_auto]" role="search">
        <div>
          <label htmlFor="buscar-usuarios" className="mb-1.5 block text-sm font-semibold text-on-surface">Buscar por nombre, correo o documento</label>
          <input id="buscar-usuarios" placeholder="Escribe un nombre, correo o documento" className={claseEntrada}
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <div>
          <label htmlFor="filtro-rol-usuario" className="mb-1.5 block text-sm font-semibold text-on-surface">Filtrar por rol</label>
          <select id="filtro-rol-usuario" className={claseEntrada} value={filtros.rol}
            onChange={(e) => setFiltros((f) => ({ ...f, rol: e.target.value, pagina: 1 }))}>
            <option value="">Todos los roles</option>
            {TODOS_LOS_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-estado-usuario" className="mb-1.5 block text-sm font-semibold text-on-surface">Filtrar por estado</label>
          <select id="filtro-estado-usuario" className={claseEntrada} value={filtros.estado}
            onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value, pagina: 1 }))}>
            <option value="">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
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
        <EstadoVacio titulo="No se encontraron usuarios" descripcion="Ajuste la búsqueda o los filtros." />
      ) : (
        <>
          <Tabla columnas={columnas} filas={datos!.items} clave={(u) => u.id} />
          <nav aria-label="Paginación" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <span>
              {datos!.total} usuario(s) · Página {datos!.paginaActual} de {totalPaginas}
            </span>
            <div className="flex gap-2">
              <Boton
                variante="secundario"
                disabled={filtros.pagina <= 1}
                onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina - 1 }))}
              >
                Anterior
              </Boton>
              <Boton
                variante="secundario"
                disabled={filtros.pagina >= totalPaginas}
                onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina + 1 }))}
              >
                Siguiente
              </Boton>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
