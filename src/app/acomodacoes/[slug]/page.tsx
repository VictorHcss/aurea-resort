import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Photo } from "@/components/ui/photo";
import { PageHero, SitePage } from "@/components/site/site-chrome";
import { capacity } from "@/components/site/suite-card";
import { getSuite, suites } from "@/content/suites";
import { formatBRL } from "@/lib/pricing";

export const generateStaticParams = () => suites.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/acomodacoes/[slug]">): Promise<Metadata> {
  const suite = getSuite((await params).slug);
  return suite ? { title: suite.name, description: suite.short } : {};
}

export default function SuitePage({ params }: PageProps<"/acomodacoes/[slug]">) {
  return (
    <SitePage active="/acomodacoes">
      <Suspense fallback={<div className="h-dvh bg-areia" />}>
        <Content params={params} />
      </Suspense>
    </SitePage>
  );
}

async function Content({ params }: Pick<PageProps<"/acomodacoes/[slug]">, "params">) {
  const suite = getSuite((await params).slug);
  if (!suite) notFound();

  return (
    <>
      <PageHero photo={suite.photo} label={`Acomodações / ${suite.category === "suite" ? "Suíte" : "Villa"}`} title={suite.name}>
        {suite.short}
      </PageHero>
      <div className="faixa py-10 md:py-19">
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div>
            <Link href="/acomodacoes" className="botao botao-claro">← Todas as acomodações</Link>
            <h2 className="mt-7 text-[2.6875rem] lg:text-[3.375rem]">Seu lugar na serra</h2>
            <p className="mt-4 max-w-[62ch] text-suave">
              {suite.short} O café da manhã servido no Raiz está incluído, com
              ingredientes da estação e vista para a mata.
            </p>
            <p className="rotulo mt-6 text-mata">{capacity(suite)}</p>
            <ul className="mt-4 grid max-w-2xl gap-x-8 sm:grid-cols-2">
              {suite.amenities.map((item) => (
                <li key={item} className="border-b border-linha py-2.5 text-sm">{item}</li>
              ))}
            </ul>
          </div>
          <aside className="painel self-start p-6.5 lg:sticky lg:top-6">
            <p className="rotulo text-mata">Tarifa a partir de</p>
            <p className="mt-5 font-titulo text-5xl leading-none text-mata lining-nums">{formatBRL(suite.nightlyCents)}</p>
            <p className="mt-4 mb-5 text-sm text-suave">Por noite, com café da manhã. Fins de semana e alta temporada têm outro valor.</p>
            <Link href={{ pathname: "/reservar", query: { suite: suite.slug } }} className="botao">Consultar datas</Link>
          </aside>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Photo name={suite.photo} className="h-58 rounded-painel md:h-70" />
          <Photo name="arquitetura" className="h-58 rounded-painel md:h-70" />
        </div>
      </div>
    </>
  );
}
