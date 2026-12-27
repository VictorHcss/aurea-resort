import Image from "next/image";
import { photos, type PhotoName } from "@/content/photos";

/** Foto que preenche a moldura definida por `className` (que precisa de altura). */
export function Photo({
  name,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  preload = false,
  decorative = false,
}: {
  name: PhotoName;
  className?: string;
  sizes?: string;
  preload?: boolean;
  decorative?: boolean;
}) {
  const { src, alt } = photos[name];
  return (
    <div className={`relative overflow-hidden bg-mata-media ${className}`}>
      <Image src={src} alt={decorative ? "" : alt} fill sizes={sizes} preload={preload} className="object-cover" />
    </div>
  );
}
