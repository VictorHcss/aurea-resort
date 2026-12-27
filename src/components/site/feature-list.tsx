import Link from "next/link";
import type { PhotoName } from "@/content/photos";
import { Photo } from "@/components/ui/photo";

export type Feature = {
  photo: PhotoName;
  title: string;
  text: string;
  hours: string;
  note: string;
};

/** Lista de foto e texto usada em Gastronomia, Experiências e O Resort. */
export function FeatureList({ label, items, action }: { label: string; items: Feature[]; action: string }) {
  return (
    <div className="faixa grid gap-10 py-10 md:gap-7 md:py-19">
      {items.map((item, i) => (
        <article key={item.title} className="grid items-center gap-x-8 gap-y-6 md:grid-cols-[45fr_55fr]">
          <Photo name={item.photo} className="h-58 rounded-painel md:h-83" />
          <div>
            <p className="rotulo text-mata">{`0${i + 1} / ${label}`}</p>
            <h2 className="mt-4 text-4xl lg:text-5xl">{item.title}</h2>
            <p className="mt-4 text-suave">{item.text}</p>
            <p className="mt-4 text-sm font-semibold">{item.hours}</p>
            <p className="mt-3 text-sm text-suave">{item.note}</p>
            <Link href="/contato" className="botao botao-claro mt-5">{action}</Link>
          </div>
        </article>
      ))}
    </div>
  );
}
