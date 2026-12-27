"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function MobileMenu({ links }: { links: readonly (readonly [string, string])[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        className="botao botao-claro max-sm:px-3.5"
        aria-expanded={open}
        aria-controls="menu-celular"
        onClick={() => setOpen(!open)}
      >
        {open ? "Fechar" : "Menu"}
      </button>
      <nav
        id="menu-celular"
        aria-label="Principal"
        hidden={!open}
        className="absolute inset-x-0 top-full z-20 animate-surgir border-t border-white/20 bg-mata pt-2 pb-6 text-white [animation-duration:260ms]"
      >
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className="faixa block py-2.5 font-titulo text-3xl hover:text-ouro-claro"
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
