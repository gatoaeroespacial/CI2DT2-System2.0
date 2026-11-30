"use client";

import { useEffect, useId, useRef, useState } from "react";

export function ConfirmacionAccion({
  etiqueta,
  titulo,
  descripcion,
  textoConfirmar,
  peligro = true,
  disabled = false,
  onConfirmar,
}: {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  textoConfirmar: string;
  peligro?: boolean;
  disabled?: boolean;
  onConfirmar: () => void;
}) {
  const [abierta, setAbierta] = useState(false);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAbierta(true)}
        className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 ${peligro ? "text-error" : "text-primary"}`}
      >
        {etiqueta}
      </button>
      <DialogoConfirmacion
        abierta={abierta}
        titulo={titulo}
        descripcion={descripcion}
        textoConfirmar={textoConfirmar}
        peligro={peligro}
        onCerrar={() => setAbierta(false)}
        onConfirmar={onConfirmar}
      />
    </>
  );
}

export function DialogoConfirmacion({
  abierta,
  titulo,
  descripcion,
  textoConfirmar,
  peligro = true,
  onCerrar,
  onConfirmar,
}: {
  abierta: boolean;
  titulo: string;
  descripcion: string;
  textoConfirmar: string;
  peligro?: boolean;
  onCerrar: () => void;
  onConfirmar: () => void;
}) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const idDescripcion = useId();

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) return;
    if (abierta && !dialogo.open) dialogo.showModal();
    if (!abierta && dialogo.open) dialogo.close();
  }, [abierta]);

  return (
      <dialog
        ref={dialogoRef}
        aria-labelledby={idTitulo}
        aria-describedby={idDescripcion}
        onCancel={onCerrar}
        onClose={onCerrar}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border-0 bg-surface-container-lowest p-0 text-on-surface shadow-xl backdrop:bg-on-surface/50"
      >
        <div className="p-6">
          <h2 id={idTitulo} className="font-headline-sm text-headline-sm font-semibold text-on-surface">{titulo}</h2>
          <p id={idDescripcion} className="mt-2 text-sm leading-relaxed text-on-surface-variant">{descripcion}</p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCerrar}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              No, volver
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmar();
                onCerrar();
              }}
              className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${peligro ? "bg-error text-on-error hover:bg-error/90 focus-visible:outline-error" : "bg-primary text-on-primary hover:bg-primary-container focus-visible:outline-primary"}`}
            >
              {textoConfirmar}
            </button>
          </div>
        </div>
      </dialog>
  );
}
