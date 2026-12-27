import Link from "next/link";
import { Suspense } from "react";
import { leave } from "@/app/recepcao/actions";
import { StaffNav, StaffNavLinks } from "@/components/recepcao/staff-nav";
import { Logo } from "@/components/ui/logo";
import { requireStaff } from "@/lib/staff-session";

/**
 * Cada página traz o próprio Suspense: ao navegar entre elas este layout já está
 * montado, e uma espera declarada aqui não apareceria.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="escuro bg-mata px-4 pt-4 pb-2 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-4 lg:py-7">
        <div className="mb-3 flex items-center justify-between gap-4 lg:mb-9 lg:px-4">
          <Logo dark />
          <LeaveButton className="lg:hidden" />
        </div>
        <Suspense fallback={<StaffNavLinks />}>
          <StaffNav />
        </Suspense>
        <div className="mt-auto grid gap-1 text-sm max-lg:hidden">
          <Suspense fallback={<p className="px-4 py-2">Equipe</p>}>
            <StaffName />
          </Suspense>
          <Link href="/" className="flex min-h-11 items-center rounded-controle px-4 text-white/85 hover:bg-white/10">Ver o site</Link>
          <LeaveButton />
        </div>
      </header>
      <main id="conteudo" className="min-w-0 px-4 py-7 md:px-8 lg:px-10 lg:py-9">
        {children}
      </main>
    </div>
  );
}

async function StaffName() {
  const { name } = await requireStaff();
  return <p className="border-t border-white/20 px-4 pt-4 pb-2 font-semibold">{name}</p>;
}

function LeaveButton({ className = "" }: { className?: string }) {
  return (
    <form action={leave} className={className}>
      <button type="submit" className="flex min-h-11 w-full items-center rounded-controle px-4 text-sm font-semibold hover:bg-white/10">Sair</button>
    </form>
  );
}
