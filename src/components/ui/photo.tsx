import Image from "next/image";
import { photos, type PhotoName } from "@/content/photos";

/** Foto que preenche a moldura definida por `className` (que precisa de altura). */
export function Photo({
  name,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  preload = false,
  decorative = false,
  zoom = false,
  reveal = false,
}: {
  name: PhotoName;
  className?: string;
  sizes?: string;
  preload?: boolean;
  decorative?: boolean;
  /** Aproxima de leve quando o cartão `group` em volta recebe o cursor. */
  zoom?: boolean;
  /** Assenta devagar ao abrir a página. Só para a foto principal. */
  reveal?: boolean;
}) {
  const { src, alt } = photos[name];
  return (
    <div className={`relative overflow-hidden bg-mata-media ${className}`}>
      <Image src={src} alt={decorative ? "" : alt} fill sizes={sizes} preload={preload} className={`object-cover ${zoom ? "transition-transform duration-700 ease-suave group-hover:scale-[1.04]" : ""} ${reveal ? "animate-surgir-foto" : ""}`} />
    </div>
  );
}
