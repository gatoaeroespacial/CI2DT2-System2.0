import { Children, cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactNode } from "react";

type Variante = "primario" | "secundario" | "peligro";

const estilos: Record<Variante, string> = {
  primario: "bg-primary text-on-primary hover:bg-primary-container disabled:bg-primary/60",
  secundario: "border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low disabled:text-outline",
  peligro: "border border-error/30 bg-surface-container-lowest text-error hover:bg-error-container disabled:text-error/50",
};

export function Boton({
  variante = "primario",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-70 ${estilos[variante]} ${className}`}
      {...props}
    />
  );
}

export const claseEntrada =
  "min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm text-on-surface transition-colors placeholder:text-on-surface-variant/80 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-error";

/** Campo de formulario accesible: etiqueta, control y mensaje de error asociados. */
export function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  obligatorio,
  children,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
  obligatorio?: boolean;
  children: ReactNode;
}) {
  const idsDescripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");
  const elementos = Children.toArray(children);
  const indiceControl = elementos.findIndex(isValidElement);
  const controles = elementos.map((child, indice) => {
    if (indice !== indiceControl || !isValidElement<{ "aria-describedby"?: string; "aria-invalid"?: boolean; "aria-required"?: boolean }>(child)) {
      return child;
    }

    const idsExistentes = child.props["aria-describedby"];
    const ids = [idsExistentes, idsDescripcion].flatMap((idsDescripcion) => idsDescripcion?.split(/\s+/) ?? []);
    const descripcion = [...new Set(ids)].join(" ");
    return cloneElement(child, {
      "aria-describedby": descripcion || undefined,
      "aria-invalid": error ? true : child.props["aria-invalid"],
      "aria-required": obligatorio ? true : child.props["aria-required"],
    });
  });

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-on-surface">
        {etiqueta}
        {obligatorio && <span aria-hidden="true" className="text-error"> *</span>}
      </label>
      {ayuda && <p id={`${id}-ayuda`} className="text-sm leading-relaxed text-on-surface-variant">{ayuda}</p>}
      {controles}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-10 text-sm text-on-surface-variant">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      {texto}
    </div>
  );
}

export function EstadoVacio({ titulo, descripcion }: { titulo: string; descripcion?: string }) {
  return (
    <div role="status" className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-12 text-center">
      <p className="font-headline-sm text-headline-sm font-semibold text-on-surface">{titulo}</p>
      {descripcion && <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">{descripcion}</p>}
    </div>
  );
}

export function EstadoError({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-error/20 bg-error-container px-6 py-6 text-center">
      <p className="text-sm leading-relaxed text-on-error-container">{mensaje}</p>
      {onReintentar && (
        <Boton variante="secundario" className="mt-3" onClick={onReintentar}>
          Reintentar
        </Boton>
      )}
    </div>
  );
}

export function Encabezado({ titulo, descripcion, children }: { titulo: string; descripcion?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-outline-variant/60 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-headline-md text-headline-md font-semibold text-on-surface">{titulo}</h1>
        {descripcion && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-on-surface-variant">{descripcion}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export type Columna<T> = { titulo: string; celda: (fila: T) => ReactNode; className?: string; visibleEnMovil?: boolean };

/** Tabla de escritorio y tarjetas equivalentes en móvil para evitar scroll horizontal. */
export function Tabla<T>({ columnas, filas, clave }: { columnas: Columna<T>[]; filas: T[]; clave: (fila: T) => string | number }) {
  const columnasMoviles = columnas.filter((columna) => columna.visibleEnMovil !== false);
  return (
    <div>
      <ul className="flex flex-col gap-3 md:hidden" aria-label="Registros">
        {filas.map((fila) => (
          <li key={clave(fila)} className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm">
            <dl className="flex flex-col gap-3">
              {columnasMoviles.map((columna) => (
                <div key={columna.titulo} className="grid grid-cols-[minmax(6rem,0.8fr)_minmax(0,1.2fr)] gap-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{columna.titulo}</dt>
                  <dd className={`min-w-0 break-words text-sm text-on-surface ${columna.className ?? ""}`}>{columna.celda(fila)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm md:block">
        <table className="min-w-full divide-y divide-outline-variant/60 text-sm">
          <thead className="bg-surface-container-low">
            <tr>
              {columnas.map((c) => (
                <th key={c.titulo} scope="col" className={`px-4 py-3 text-left font-semibold text-on-surface-variant ${c.className ?? ""}`}>
                  {c.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40">
            {filas.map((fila) => (
              <tr key={clave(fila)} className="transition-colors hover:bg-surface-container-low">
                {columnas.map((c) => (
                  <td key={c.titulo} className={`px-4 py-3 text-on-surface ${c.className ?? ""}`}>
                    {c.celda(fila)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
