import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/site/site-chrome";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <SitePage>
      <div className="faixa py-20 lg:py-28">
        <h1 className="text-5xl lg:text-6xl">Este caminho termina na mata</h1>
        <p className="mt-5 mb-8 max-w-[52ch] text-suave">
          O endereço não existe ou a reserva não foi encontrada. Para abrir uma
          reserva, use o código e o e-mail.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="botao">Voltar ao início</Link>
          <Link href="/area-do-hospede" className="botao botao-claro">Área do hóspede</Link>
        </div>
      </div>
    </SitePage>
  );
}
