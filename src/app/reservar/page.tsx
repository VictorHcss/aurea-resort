import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookingSteps } from "@/components/hospede/booking-steps";
import { Checkout } from "@/components/hospede/checkout";
import { Photo } from "@/components/ui/photo";
import { SearchForm } from "@/components/hospede/search-form";
import { GuestLoading, GuestShell } from "@/components/hospede/guest-shell";
import { capacity } from "@/components/site/suite-card";
import { getSuite, suites } from "@/content/suites";
import { formatBRL, quote } from "@/lib/pricing";
import { getAvailability } from "@/lib/reservations";
import { staySchema, type Stay } from "@/lib/stay";

export const metadata: Metadata = { title: "Reservar" };

type Query = { entrada?: string; saida?: string; hospedes?: string; suite?: string };

export default function ReservePage({ searchParams }: PageProps<"/reservar">) {
  return (
    <GuestShell label="Reserva direta / Serra da Mantiqueira" action={["/", "Sair da reserva"]}>
      <Suspense fallback={<GuestLoading>Consultando as datas…</GuestLoading>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </GuestShell>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/reservar">, "searchParams">) {
  // A validação compara com a data de hoje, que só vale na hora do pedido.
  await connection();
  const raw = await searchParams;
  const query: Query = Object.fromEntries(
    Object.entries(raw).filter(([, value]) => typeof value === "string"),
  );
  const stay = staySchema.safeParse(query);
  if (!stay.success || "alterar" in raw)
    return (
      <Dates
        query={query}
        message={!stay.success && (query.entrada || query.saida) ? stay.error.issues[0].message : undefined}
      />
    );

  let availability: Map<string, number>;
  try {
    availability = await getAvailability(stay.data);
  } catch (error) {
    console.error("Falha ao consultar disponibilidade", error);
    return (
      <Dates
        query={query}
        message="O sistema de reservas está fora do ar. Espere um instante e consulte de novo."
      />
    );
  }

  const chosen = query.suite ? getSuite(query.suite) : undefined;
  const fits = chosen && stay.data.hospedes <= chosen.maxGuests;
  if (chosen && fits && availability.get(chosen.slug))
    return <Checkout key={JSON.stringify(query)} suite={chosen} stay={stay.data} />;

  return (
    <Results
      stay={stay.data}
      availability={availability}
      notice={
        chosen &&
        (fits
          ? `${chosen.name} não tem vaga nessas datas. Veja o que está livre.`
          : `${chosen.name} recebe até ${chosen.maxGuests} hóspedes. Veja as opções para ${stay.data.hospedes}.`)
      }
    />
  );
}

function Dates({ query, message }: { query: Query; message?: string }) {
  const suite = query.suite ? getSuite(query.suite) : undefined;
  return (
    <>
      <BookingSteps current={1} />
      <div className="grid gap-5 lg:grid-cols-[1.8fr_1fr]">
        <section className="painel animate-surgir self-start p-5.5 md:p-8">
          <p className="rotulo text-mata">Planeje sua estadia</p>
          <h1 className="mt-4 text-[2.6875rem] lg:text-[3.5rem]">Quando vamos receber você?</h1>
          <p className="mt-4 mb-5 text-suave">
            {suite ? `Escolha as datas para a ${suite.name}.` : "Selecione as datas e informe o número de pessoas."}
          </p>
          {message && <p role="alert" className="mb-4 rounded-controle bg-erro-claro p-3 text-sm font-medium text-erro">{message}</p>}
          <SearchForm key={JSON.stringify(query)} initial={query} suite={suite?.slug} maxGuests={suite?.maxGuests} />
        </section>
        <div className="max-lg:order-first lg:sticky lg:top-6 lg:self-start">
          <Photo name={suite?.photo ?? "resort"} className="h-58 rounded-painel lg:h-[min(46rem,calc(100dvh-3rem))]" sizes="(min-width: 1024px) 34vw, 100vw" preload />
        </div>
      </div>
    </>
  );
}

function Results({ stay, availability, notice }: { stay: Stay; availability: Map<string, number>; notice?: string }) {
  const options = suites.filter((suite) => suite.maxGuests >= stay.hospedes);
  const open = options.filter((suite) => availability.get(suite.slug)).length;
  return (
    <>
      <BookingSteps current={2} />
      <p className="rotulo text-mata">Disponibilidade</p>
      <h1 className="mt-4 text-[2.6875rem] lg:text-[3.5rem]">Escolha sua acomodação</h1>
      <p className="mt-4 text-suave">Valores para toda a estadia, com café da manhã e taxas incluídos.</p>
      {notice && <p role="status" className="mt-5 rounded-controle bg-erro-claro p-3 text-sm font-medium text-erro">{notice}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <p className="flex min-h-11 flex-1 basis-60 items-center rounded-controle bg-menta px-3.5 text-sm font-semibold">
          {open === 0 ? "Nenhuma acomodação livre" : open === 1 ? "1 acomodação disponível" : `${open} acomodações disponíveis`}
        </p>
        <Link href={{ pathname: "/reservar", query: { ...stay, alterar: "1" } }} className="botao botao-claro">
          Alterar datas e hóspedes
        </Link>
      </div>
      <ul className="mt-5 grid gap-5 lg:grid-cols-2">
        {options.map((suite, i) => {
          const free = availability.get(suite.slug) ?? 0;
          const price = quote(suite.nightlyCents, stay.entrada, stay.saida);
          return (
            <li
              key={suite.slug}
              style={{ animationDelay: `${i * 70}ms` }}
              className="painel group grid animate-surgir overflow-hidden sm:grid-cols-[13rem_1fr]"
            >
              <Photo name={suite.photo} className={`h-44 sm:h-full ${free ? "" : "opacity-50"}`} sizes="(min-width: 640px) 13rem, 100vw" zoom={free > 0} />
              <div className="p-5 md:p-6">
                <h2 className="text-[2.125rem]">{suite.name}</h2>
                <p className="rotulo mt-2.5 text-[0.6875rem] text-mata">{capacity(suite)}</p>
                <p className="mt-2.5 text-sm text-suave">{suite.short}</p>
                {free > 0 && free <= 2 && free < suite.units.length && (
                  <p className="mt-2 text-sm font-semibold text-erro">
                    {free === 1 ? "Resta 1 unidade" : `Restam ${free} unidades`}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  {free ? (
                    <>
                      <p className="text-sm">
                        <strong className="block font-titulo text-[1.875rem] leading-none font-medium text-mata lining-nums">{formatBRL(price.totalCents)}</strong>
                        <span className="text-suave">total por {price.nights} diárias</span>
                      </p>
                      <Link
                        href={{ pathname: "/reservar", query: { ...stay, suite: suite.slug } }}
                        className="botao"
                        aria-label={`Selecionar ${suite.name}`}
                      >
                        Selecionar
                      </Link>
                    </>
                  ) : (
                    <p className="text-sm font-semibold">Sem vaga nessas datas</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
