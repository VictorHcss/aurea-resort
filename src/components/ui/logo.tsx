import Link from "next/link";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" aria-label="Áurea Resort, página inicial" className={dark ? "text-white" : "text-mata"}>
      <span className="block font-titulo text-[1.875rem] leading-none font-medium tracking-wide">ÁUREA</span>
      <span className={`mt-1 block text-[0.625rem] leading-none font-medium tracking-[0.42em] ${dark ? "text-ouro-claro" : ""}`}>
        RESORT
      </span>
    </Link>
  );
}
