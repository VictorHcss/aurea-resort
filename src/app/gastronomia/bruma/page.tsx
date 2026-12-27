import type { Metadata } from "next";
import Link from "next/link";
import { DrinkMenu } from "@/components/gastronomia/drink-menu";
import { SitePage } from "@/components/site/site-chrome";
import { Photo } from "@/components/ui/photo";
import { snacks, wines } from "@/content/menu";
import { formatBRL } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Bruma Bar",
  description:
    "Carta do Bruma: coquetéis botânicos por sabor, vinhos de altitude e petiscos para o pôr do sol.",
};

export default function BrumaPage() {
  return (
    <SitePage active="/gastronomia" overlay>
      <div className="escuro bg-noite text-white">
        <section className="relative isolate flex min-h-[30rem] flex-col justify-end lg:min-h-[min(88svh,46rem)]">
          <Photo
            name="bar"
            className="absolute! inset-0 -z-20"
            sizes="100vw"
            preload
            decorative
            reveal
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-noite via-noite/45 to-noite/55" />
          <div className="faixa pt-24 pb-12 lg:pb-16">
            <p className="rotulo text-ouro-claro">Gastronomia / Bar</p>
            <h1 className="mt-4 text-[4.5rem] text-white md:text-[7rem]">
              Bruma
            </h1>
            <p className="mt-5 max-w-[32rem] md:text-lg">
              Coquetéis botânicos, vinhos da região e uma varanda voltada para o
              pôr do sol.
            </p>
            <p className="mt-4 text-sm font-semibold">
              Terça a domingo · 16h às 23h
            </p>
          </div>
        </section>

        <section aria-labelledby="carta" className="faixa py-12 md:py-19">
          <Link
            href="/gastronomia"
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            ← Gastronomia
          </Link>
          <h2
            id="carta"
            className="mt-6 text-[2.6875rem] text-white lg:text-[3.375rem]"
          >
            Que sabor combina com hoje?
          </h2>
          <p className="mt-3 mb-7 text-white/80">
            Escolha um caminho e veja os drinks da casa.
          </p>
          <DrinkMenu />
        </section>

        <section aria-labelledby="hora" className="border-t border-white/15">
          <div className="faixa grid gap-x-16 gap-y-9 py-12 md:py-19 lg:grid-cols-[2fr_3fr]">
            <div>
              <p className="rotulo text-ouro-claro">
                Todos os dias de bar, das 17h às 19h
              </p>
              <h2
                id="hora"
                className="mt-4 text-[2.6875rem] text-white lg:text-[3.375rem]"
              >
                Hora da bruma
              </h2>
              <p className="mt-4 max-w-[40ch] text-white/80">
                Quando o sol baixa e a névoa sobe do vale, a varanda serve
                petiscos pensados para um drink da carta.
              </p>
            </div>
            <ul>
              {snacks.map((snack) => (
                <li
                  key={snack.name}
                  className="border-t border-white/15 py-5 first:border-0 first:pt-0"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[1.625rem] text-white">{snack.name}</h3>
                    <p className="font-semibold whitespace-nowrap text-ouro-claro">
                      {formatBRL(snack.priceCents)}
                    </p>
                  </div>
                  <p className="mt-1.5 text-white/80">{snack.text}</p>
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">Com {snack.drink}</span>
                    <span className="text-white/70">
                      {" "}
                      · Contém {snack.allergens.join(", ")}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="vinhos" className="border-t border-white/15">
          <div className="faixa py-12 md:py-19">
            <h2
              id="vinhos"
              className="text-[2.6875rem] text-white lg:text-[3.375rem]"
            >
              Vinhos em taça
            </h2>
            <ul className="mt-7 grid gap-x-16 md:grid-cols-2">
              {wines.map((wine) => (
                <li
                  key={wine.name}
                  className="flex items-baseline justify-between gap-4 border-t border-white/15 py-5"
                >
                  <div>
                    <h3 className="text-[1.5rem] text-white">{wine.name}</h3>
                    <p className="mt-1.5 text-sm text-white/80">{wine.text}</p>
                  </div>
                  <p className="font-semibold whitespace-nowrap text-ouro-claro">
                    {formatBRL(wine.priceCents)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contato" className="botao botao-ouro">
                Consultar mesas
              </Link>
              <Link href="/gastronomia/raiz" className="botao botao-claro">
                Ver o cardápio do Raiz
              </Link>
            </div>
            <p className="mt-8 max-w-[75ch] text-sm text-white/75">
              Carta, valores e avaliações são ilustrativos. Bebidas alcoólicas
              só para maiores de 18 anos. Se beber, não dirija.
            </p>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
