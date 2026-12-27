import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { SelectField } from "@/components/ui/fields";
import { PageHero, SitePage } from "@/components/site/site-chrome";
import { SuiteCard } from "@/components/site/suite-card";
import { suites } from "@/content/suites";

export const metadata: Metadata = {
  title: "Acomodações",
  description: "Suítes e villas do Áurea Resort, na Serra da Mantiqueira, para até seis hóspedes.",
};

export default function SuitesPage({ searchParams }: PageProps<"/acomodacoes">) {
  return (
    <SitePage active="/acomodacoes">
      <PageHero photo="horizonte" label="Estadia" title="Acomodações">
        Da primeira luz ao fim do dia, uma estadia à altura da paisagem.
      </PageHero>
      <div className="faixa py-10 md:py-19">
        <Suspense fallback={<Collection filters={{}} />}>
          <Filtered searchParams={searchParams} />
        </Suspense>
      </div>
    </SitePage>
  );
}

type Filters = Record<string, string | string[] | undefined>;

async function Filtered({ searchParams }: Pick<PageProps<"/acomodacoes">, "searchParams">) {
  return <Collection filters={await searchParams} />;
}

function Collection({ filters }: { filters: Filters }) {
  const text = (name: string) => (typeof filters[name] === "string" ? filters[name] : "");
  const guests = text("capacidade");
  const category = text("categoria");
  const max = text("diaria");
  const active = Boolean(guests || category || max);
  const found = suites.filter(
    (suite) =>
      (!guests || suite.maxGuests >= Number(guests)) &&
      (!category || suite.category === category) &&
      (!max || suite.nightlyCents <= Number(max) * 100),
  );
  return (
    <>
      <Form key={guests + category + max} action="/acomodacoes" className="grid items-center gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
        <SelectField
          name="capacidade"
          label="Capacidade"
          defaultValue={guests}
          options={[["", "Qualquer capacidade"], ["2", "2 hóspedes"], ["4", "4 hóspedes"], ["6", "6 hóspedes"]]}
        />
        <SelectField
          name="categoria"
          label="Categoria"
          defaultValue={category}
          options={[["", "Todas as categorias"], ["suite", "Suítes"], ["villa", "Villas"]]}
        />
        <SelectField
          name="diaria"
          label="Valor por diária"
          defaultValue={max}
          options={[["", "Qualquer faixa"], ["1700", "Até R$ 1.700"], ["3000", "Até R$ 3.000"]]}
        />
        <button type="submit" className="botao">Aplicar filtros</button>
      </Form>
      <div className="my-6 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="rotulo text-mata">
          {found.length === 1 ? "1 acomodação" : `${found.length} acomodações`}
        </p>
        {active && (
          <Link href="/acomodacoes" className="text-sm font-semibold underline underline-offset-4">Limpar filtros</Link>
        )}
      </div>
      {found.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {found.map((suite) => <SuiteCard key={suite.slug} suite={suite} />)}
        </div>
      ) : (
        <p className="painel p-6">Nenhuma acomodação atende a esses filtros. Aumente o valor ou reduza o número de hóspedes.</p>
      )}
    </>
  );
}
