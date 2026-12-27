import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { SitePage } from "@/components/site/site-chrome";
import { SuiteCard } from "@/components/site/suite-card";
import { suites } from "@/content/suites";

export default function HomePage() {
  return (
    <SitePage active="/" overlay>
      <section className="escuro relative isolate flex min-h-[38rem] flex-col justify-end bg-mata text-white lg:min-h-[min(100svh,56rem)]">
        <Photo name="resort" className="absolute! inset-0 -z-20" sizes="100vw" preload decorative reveal />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#14251d]/90 via-[#14251d]/45 to-[#14251d]/60" />
        <div className="faixa pt-16 pb-14 lg:pb-20">
          <p className="rotulo text-ouro-claro">Serra da Mantiqueira / Brasil</p>
          <h1 className="mt-5 max-w-[12ch] text-[3.4375rem] text-white md:text-[5.625rem]">
            Uma experiência além da hospedagem.
          </h1>
          <p className="mt-6 max-w-[30rem] md:text-lg">
            Um refúgio entre a mata e as montanhas, onde o tempo encontra outro ritmo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/reservar" className="botao botao-ouro">Consultar datas</Link>
            <Link href="/o-resort" className="botao botao-claro">Descubra o resort</Link>
          </div>
        </div>
      </section>

      <section className="faixa grid items-center gap-8 py-12 md:grid-cols-2 lg:gap-16 lg:py-24">
        <div className="max-md:contents">
          <div>
            <p className="rotulo text-mata">O refúgio</p>
            <h2 className="mt-4 text-[2.6875rem] lg:text-[3.8125rem]">Deixe o mundo lá fora.</h2>
            <p className="mt-5 max-w-[46ch] text-suave">
              Arquitetura, silêncio e hospitalidade à altura da paisagem.
            </p>
          </div>
          <Link href="/o-resort" className="botao botao-claro justify-self-start max-md:order-last md:mt-7">
            Conheça o Áurea
          </Link>
        </div>
        <Photo name="arquitetura" className="h-58 rounded-painel md:h-110" />
      </section>

      <section className="faixa bg-areia py-12 lg:py-24">
        <p className="rotulo text-mata">Acomodações</p>
        <h2 className="mt-4 text-[2.6875rem] lg:text-[3.8125rem]">Espaço para respirar</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:mt-10">
          {suites.slice(0, 2).map((suite) => <SuiteCard key={suite.slug} suite={suite} as="h3" />)}
        </div>
        <Link href="/acomodacoes" className="botao mt-6">Ver todas as acomodações</Link>
      </section>

      <section className="escuro bg-mata text-white md:grid md:grid-cols-2">
        <Photo name="restaurante" className="h-64 md:h-full md:min-h-125" />
        <div className="px-5.5 py-12 md:self-center lg:px-20">
          <p className="rotulo text-ouro-claro">Gastronomia</p>
          <h2 className="mt-4 text-[2.6875rem] text-white lg:text-[3.8125rem]">À mesa, a Mantiqueira.</h2>
          <p className="mt-5 max-w-[42ch]">
            Conheça o Raiz Restaurante e os coquetéis botânicos do Bruma Bar.
          </p>
          <Link href="/gastronomia" className="botao botao-claro mt-7">Explorar gastronomia</Link>
        </div>
      </section>

      <section className="faixa py-12 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="rotulo text-mata">Experiências</p>
            <h2 className="mt-4 text-[2.6875rem] lg:text-[3.8125rem]">O tempo é seu.</h2>
            <p className="mt-4 text-suave">Trilhas, spa e rituais ao ar livre.</p>
          </div>
          <Link href="/experiencias" className="botao">Ver experiências</Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-[2fr_1fr]">
          <Photo name="experiencia" className="h-58 rounded-painel md:h-110" sizes="(min-width: 768px) 66vw, 100vw" />
          <Photo name="spa" className="h-58 rounded-painel md:h-110" sizes="(min-width: 768px) 33vw, 100vw" />
        </div>
      </section>

      <section className="faixa bg-areia py-14 text-center lg:py-20">
        <h2 className="mx-auto max-w-[18ch] text-[2.6875rem] lg:text-[3.8125rem]">Sua próxima pausa.</h2>
        <p className="mt-4 text-suave">Consulte as datas para sua estadia.</p>
        <Link href="/reservar" className="botao mt-7">Reservar agora</Link>
      </section>
    </SitePage>
  );
}
