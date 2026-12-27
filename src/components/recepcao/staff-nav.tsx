"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/recepcao", "Hoje"],
  ["/recepcao/reservas", "Reservas"],
  ["/recepcao/mapa", "Ocupação"],
  ["/recepcao/mensagens", "Mensagens"],
] as const;

export function StaffNavLinks({ path = "" }: { path?: string }) {
  return (
    <nav aria-label="Recepção" className="flex gap-1 max-lg:-mx-1 max-lg:overflow-x-auto lg:grid">
      {links.map(([href, label]) => {
        const active = href === "/recepcao" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 items-center rounded-controle px-3 text-sm font-medium whitespace-nowrap text-white/85 transition-colors duration-200 hover:bg-white/10 focus-visible:-outline-offset-2 aria-[current]:bg-white aria-[current]:font-semibold aria-[current]:text-mata lg:px-4"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function StaffNav() {
  return <StaffNavLinks path={usePathname()} />;
}
