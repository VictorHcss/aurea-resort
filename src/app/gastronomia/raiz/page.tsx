import type { Metadata } from "next";
import Link from "next/link";
import { DishMenu } from "@/components/gastronomia/dish-menu";
import { TastingMenu } from "@/components/gastronomia/tasting-menu";
import { PageHero, SitePage } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: "Raiz Restaurante",
  description: "Cardápio do Raiz: café da manhã, almoço, jantar e menu degustação com ingredientes da Mantiqueira.",
};

export default function RaizPage() {
  return (
    <SitePage active="/gastronomia">
      <PageHero photo="restaurante" label="Gastronomia / Restaurante" title="Raiz">
        Cozinha de estação, de pequenos produtores e da nossa horta.
      </PageHero>
      <section aria-labelledby="cardapio" className="faixa py-10 md:py-19">
        <Link href="/gastronomia" className="botao botao-claro">← Gastronomia</Link>
        <h2 id="cardapio" className="mt-7 mb-6 text-[2.6875rem] lg:text-[3.375rem]">Cardápio</h2>
        <DishMenu />
        <p className="mt-10 max-w-[75ch] border-t border-linha pt-5 text-sm text-suave">
          Cardápio, valores e avaliações são ilustrativos. Em uma cozinha com trigo, leite, ovos,
          peixe e castanhas, traços podem aparecer em qualquer prato: avise a equipe sobre alergias.
        </p>
      </section>
      <section aria-labelledby="degustacao" className="bg-areia/60">
        <div className="faixa py-12 md:py-19">
          <p className="rotulo text-mata">Menu degustação</p>
          <h2 id="degustacao" className="mt-4 mb-9 text-[2.6875rem] lg:text-[3.375rem]">A serra em cinco tempos</h2>
          <TastingMenu />
        </div>
      </section>
      <section className="faixa flex flex-wrap items-end justify-between gap-6 py-12 md:py-19">
        <div>
          <h2 className="text-[2.6875rem]">Antes ou depois da mesa</h2>
          <p className="mt-3 text-suave">O Bruma abre às 16h, de terça a domingo.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contato" className="botao">Consultar mesas</Link>
          <Link href="/gastronomia/bruma" className="botao botao-claro">Conhecer o Bruma Bar</Link>
        </div>
      </section>
    </SitePage>
  );
}
