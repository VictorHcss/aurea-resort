/** Título das telas da recepção, com espaço para uma ação ao lado. */
export function PanelTitle({ title, detail, children }: { title: string; detail?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-[2.6875rem] lg:text-[3.25rem]">{title}</h1>
        {detail && <p className="mt-2 break-words text-suave">{detail}</p>}
      </div>
      {children}
    </div>
  );
}

/** Filtros em forma de links: o endereço guarda a escolha. */
export const pill =
  "inline-flex min-h-11 items-center rounded-full border border-linha bg-white px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200 hover:border-mata aria-[current]:border-mata aria-[current]:bg-mata aria-[current]:text-white";

export function PanelLoading() {
  return (
    <div role="status">
      <p className="sr-only">Carregando…</p>
      <div aria-hidden="true" className="grid animate-pulsar gap-5">
        <div className="h-13 w-56 rounded-controle bg-areia" />
        <div className="h-28 rounded-painel bg-areia" />
        <div className="h-96 rounded-painel bg-areia" />
      </div>
    </div>
  );
}
