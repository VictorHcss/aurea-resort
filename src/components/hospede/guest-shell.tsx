import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { CONTACT_EMAIL } from "@/content/contact";

/** Moldura da reserva e da área do hóspede. A recepção terá a sua própria. */
export function GuestShell({
  label,
  action,
  children,
}: {
  label: string;
  action: readonly [href: "/" | "/area-do-hospede" | "/reservar", text: string];
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="escuro faixa flex min-h-19 items-center justify-between gap-4 bg-mata py-4 text-white">
        <Logo dark />
        <p className="rotulo max-md:hidden">{label}</p>
        <Link href={action[0]} className="botao border-white/35 bg-transparent hover:bg-white/10 hover:shadow-none">{action[1]}</Link>
      </header>
      <main id="conteudo" className="faixa flex-1 pt-7 pb-14 md:pt-9">{children}</main>
      <footer className="faixa pb-8 text-[0.8125rem]">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-linha pt-5">
          <p className="font-semibold text-mata">Áurea Resort, projeto demonstrativo</p>
          <p className="text-suave">Precisa de ajuda? {CONTACT_EMAIL}</p>
        </div>
      </footer>
    </>
  );
}

/** Lugar guardado enquanto a página busca os dados. */
export function GuestLoading({ children }: { children: string }) {
  return (
    <div role="status">
      <p className="sr-only">{children}</p>
      <div aria-hidden="true" className="grid animate-pulsar gap-5">
        <div className="h-9 rounded-controle bg-areia" />
        <div className="grid gap-5 lg:grid-cols-[1fr_24rem]">
          <div className="h-125 rounded-painel bg-areia" />
          <div className="h-80 rounded-painel bg-areia" />
        </div>
      </div>
    </div>
  );
}
