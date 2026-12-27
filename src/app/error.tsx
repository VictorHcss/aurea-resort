"use client";

import { useEffect } from "react";
import { SitePage } from "@/components/site/site-chrome";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <SitePage>
      <div className="faixa py-20 lg:py-28">
        <h1 className="text-5xl lg:text-6xl">Não conseguimos abrir esta página</h1>
        <p className="mt-5 mb-8 max-w-[52ch] text-suave">
          O sistema de reservas pode estar fora do ar. Nenhuma reserva foi alterada.
        </p>
        <button type="button" className="botao" onClick={() => retry()}>Tentar de novo</button>
      </div>
    </SitePage>
  );
}
