import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Photo } from "@/components/ui/photo";
import { CONTACT_EMAIL } from "@/content/contact";
import type { PhotoName } from "@/content/photos";
import { MobileMenu } from "./mobile-menu";

const links = [
  ["/", "Início"],
  ["/acomodacoes", "Acomodações"],
  ["/gastronomia", "Gastronomia"],
  ["/experiencias", "Experiências"],
  ["/o-resort", "O Resort"],
  ["/contato", "Contato"],
] as const;

type SiteHref = (typeof links)[number][0];

function SiteHeader({ active, overlay }: { active?: SiteHref; overlay: boolean }) {
  return (
    <header
      className={`faixa z-20 flex min-h-[5.125rem] items-center justify-between gap-4 py-4 max-lg:bg-mata ${
        overlay ? "escuro inset-x-0 top-0 text-white max-lg:relative lg:absolute" : "relative max-lg:text-white"
      }`}
    >
      <span className={overlay ? "" : "max-lg:hidden"}><Logo dark={overlay} /></span>
      {!overlay && <span className="escuro lg:hidden"><Logo dark /></span>}
      <nav aria-label="Principal" className="hidden gap-6 text-sm lg:flex">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={href === active ? "page" : undefined}
            className="relative py-2 after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-ouro after:transition-transform after:duration-300 after:ease-suave hover:after:scale-x-100 aria-[current]:font-semibold aria-[current]:after:scale-x-100"
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2 lg:gap-4">
        <Link href="/area-do-hospede" className="hidden py-2 text-sm font-semibold underline-offset-4 hover:underline lg:block">
          Área do hóspede
        </Link>
        <Link href="/reservar" className={`botao max-sm:px-3.5 ${overlay ? "botao-ouro" : "max-lg:botao-ouro"}`}>
          <span>Reservar<span className="max-sm:hidden"> agora</span></span>
        </Link>
        <MobileMenu links={[...links, ["/area-do-hospede", "Área do hóspede"]]} />
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="escuro faixa bg-mata pt-14 pb-20 text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <p className="font-titulo text-[2rem] leading-none">ÁUREA RESORT</p>
        <p className="text-sm">
          Serra da Mantiqueira, MG
          <span className="mx-2 max-sm:hidden" aria-hidden="true">·</span>
          <span className="max-sm:block">{CONTACT_EMAIL}</span>
        </p>
        <Link href="/reservar" className="botao botao-ouro">Planejar uma estadia</Link>
      </div>
      <p className="mt-8 max-w-[75ch] text-[0.8125rem] text-white/80">
        Áurea Resort é um hotel fictício, criado como projeto de portfólio. O
        sistema de reservas funciona, mas nada é cobrado e nenhum quarto espera
        por você.
      </p>
      <Link href="/recepcao" prefetch={false} className="mt-4 inline-block py-2 text-[0.8125rem] font-semibold underline-offset-4 hover:underline">
        Área da equipe
      </Link>
    </footer>
  );
}

/** Página do site público, com cabeçalho e rodapé. */
export function SitePage({
  active,
  overlay = false,
  children,
}: {
  active?: SiteHref;
  overlay?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader active={active} overlay={overlay} />
      <main id="conteudo" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}

/** Abertura das páginas internas: foto escurecida, rótulo, título e frase. */
export function PageHero({
  photo,
  label,
  title,
  children,
}: {
  photo?: PhotoName;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative isolate bg-mata text-white ${photo ? "min-h-80 lg:min-h-[27.75rem]" : ""}`}>
      {photo && (
        <>
          <Photo name={photo} className="absolute! inset-0 -z-20" sizes="100vw" preload decorative reveal />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-noite/85 to-noite/45" />
        </>
      )}
      <div className="faixa py-12 lg:py-19">
        <p className="rotulo text-ouro-claro">{label}</p>
        <h1 className="mt-3 text-[3.125rem] text-white md:text-[4.8125rem]">{title}</h1>
        <p className="mt-4 max-w-[34rem]">{children}</p>
      </div>
    </div>
  );
}
