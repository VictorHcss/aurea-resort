import Link from "next/link";
import type { Suite } from "@/content/suites";
import { formatBRL } from "@/lib/pricing";
import { Photo } from "@/components/ui/photo";

export const capacity = (suite: Suite) => `${suite.maxGuests} hóspedes / ${suite.area} m²`;

export function SuiteCard({ suite, as: Heading = "h2" }: { suite: Suite; as?: "h2" | "h3" }) {
  return (
    <article className="painel group flex flex-col overflow-hidden">
      <Photo name={suite.photo} className="h-58 md:h-70" zoom />
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="rotulo text-mata">{capacity(suite)}</p>
        <Heading className="mt-3 text-[2.125rem] md:text-[2.5rem]">{suite.name}</Heading>
        <p className="mt-2.5 mb-5 text-sm text-suave">{suite.short}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">{formatBRL(suite.nightlyCents)} / diária</p>
          <Link href={`/acomodacoes/${suite.slug}`} className="botao botao-claro" aria-label={`Ver acomodação ${suite.name}`}>
            Ver acomodação
          </Link>
        </div>
      </div>
    </article>
  );
}
