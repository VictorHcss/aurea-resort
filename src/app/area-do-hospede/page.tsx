import type { Metadata } from "next";
import Link from "next/link";
import { FindForm } from "@/components/booking-forms";
import { Photo } from "@/components/photo";

export const metadata: Metadata = { title: "Área do hóspede" };

export default function GuestAreaPage() {
  return (
    <main id="conteudo" className="grid flex-1 lg:grid-cols-[48fr_52fr]">
      <div className="escuro relative isolate flex min-h-75 flex-col justify-between gap-10 bg-mata p-5.5 text-white lg:p-13.5">
        <Photo name="resort" className="absolute! inset-0 -z-20" sizes="(min-width: 1024px) 48vw, 100vw" preload decorative />
        <div className="absolute inset-0 -z-10 bg-[#14251d]/60" />
        <Link href="/" className="self-start text-sm font-semibold underline-offset-4 hover:underline">← Voltar ao site</Link>
        <div>
          <p className="rotulo text-ouro-claro">Áurea Resort / Mantiqueira</p>
          <p className="mt-3 max-w-[12ch] font-titulo text-[2.6875rem] leading-none lg:text-[4.625rem]">Sua estadia começa aqui.</p>
        </div>
        <p className="text-sm max-lg:hidden">Uma experiência além da hospedagem.</p>
      </div>
      <div className="px-5.5 py-10 lg:self-center lg:px-18">
        <p className="rotulo text-mata">Acesso do hóspede</p>
        <h1 className="mt-4 text-[2.6875rem] lg:text-[3.5625rem]">Boas-vindas ao Áurea.</h1>
        <p className="mt-4 mb-6 text-suave">
          Entre com o e-mail e o código da reserva para ver os detalhes ou cancelar.
        </p>
        <FindForm />
        <p className="mt-6 text-sm">
          Ainda não reservou?{" "}
          <Link href="/reservar" className="font-semibold underline underline-offset-4">Planeje sua estadia</Link>
        </p>
      </div>
    </main>
  );
}
