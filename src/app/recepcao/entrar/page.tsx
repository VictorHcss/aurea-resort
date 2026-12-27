import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/recepcao/login-form";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main id="conteudo" className="grid flex-1 content-center justify-items-center gap-8 bg-mata px-5.5 py-12">
      <div className="escuro"><Logo dark /></div>
      <div className="painel w-full max-w-md animate-surgir p-5.5 md:p-9">
        <h1 className="text-[2.6875rem]">Recepção</h1>
        <p className="mt-3 mb-6 text-suave">Acesso da equipe do resort.</p>
        <LoginForm />
      </div>
      <p className="escuro text-sm text-white">
        Tem uma reserva?{" "}
        <Link href="/area-do-hospede" className="font-semibold underline underline-offset-4">Vá para a área do hóspede</Link>
      </p>
    </main>
  );
}
