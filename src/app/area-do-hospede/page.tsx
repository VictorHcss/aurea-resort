import type { Metadata } from "next";
import Link from "next/link";
import { FindForm } from "@/components/hospede/booking-forms";
import { Icon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = { title: "Área do hóspede" };

export default function GuestAreaPage() {
  return (
    <main
      id="conteudo"
      className="grid flex-1 max-lg:grid-rows-[auto_1fr] lg:grid-cols-[48fr_52fr]"
    >
      <div className="escuro relative isolate flex min-h-75 flex-col justify-between gap-10 overflow-hidden bg-mata p-5.5 text-white lg:p-13.5">
        <Photo
          name="resort"
          className="absolute! inset-0 -z-20"
          sizes="(min-width: 1024px) 60vw, 100vw"
          preload
          decorative
          reveal
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-noite/90 via-noite/45 to-noite/55" />
        <div className="flex items-center justify-between gap-4">
          <Logo dark />
          <Link
            href="/"
            className="text-sm font-semibold underline-offset-4 hover:underline"
          >
            ← Voltar ao site
          </Link>
        </div>
        <div className="animate-surgir max-lg:pb-8">
          <p className="rotulo text-ouro-claro">Serra da Mantiqueira</p>
          <p className="mt-3 max-w-[12ch] font-titulo text-[2.6875rem] leading-none lg:text-[4.625rem]">
            Sua estadia começa aqui.
          </p>
        </div>
      </div>
      <div className="px-5.5 pb-12 lg:self-center lg:px-18 lg:py-12">
        <div className="painel relative mx-auto max-w-lg animate-surgir p-5.5 [animation-delay:90ms] max-lg:-mt-10 md:p-9">
          <h1 className="text-[2.6875rem] lg:text-[3.25rem]">
            Boas-vindas ao Áurea.
          </h1>
          <p className="mt-4 mb-6 text-suave">
            Entre com o e-mail e o código da reserva para acompanhar sua
            estadia.
          </p>
          <FindForm />
          <details className="group mt-6 border-t border-linha pt-5 text-sm">
            <summary className="flex list-none items-center justify-between gap-3 font-semibold text-mata [&::-webkit-details-marker]:hidden">
              Onde encontro o código?
              <Icon
                name="chevronDown"
                className="transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <p className="mt-3 text-suave">
              Ele aparece na página da reserva assim que você conclui, começa
              com AR- e tem mais seis letras ou números. O Áurea não envia
              e-mails, então guarde o código.
            </p>
          </details>
        </div>
        <p className="mt-6 text-center text-sm">
          Ainda não reservou?{" "}
          <Link
            href="/reservar"
            className="font-semibold text-mata underline underline-offset-4"
          >
            Planeje sua estadia
          </Link>
        </p>
      </div>
    </main>
  );
}
