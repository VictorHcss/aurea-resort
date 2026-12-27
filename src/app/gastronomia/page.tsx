import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SitePage } from "@/components/site/site-chrome";
import { Photo } from "@/components/ui/photo";
import { Rating } from "@/components/ui/rating";
import { dishes, drinks } from "@/content/menu";
import { topRated } from "@/lib/menu";

export const metadata: Metadata = {
  title: "Gastronomia",
  description: "Raiz Restaurante e Bruma Bar: cozinha de estação e coquetéis botânicos na Mantiqueira.",
};

const houses = [
  {
    href: "/gastronomia/raiz",
    photo: "restaurante",
    kind: "Restaurante",
    name: "Raiz Restaurante",
    text: "Cozinha de estação, de pequenos produtores e da nossa horta.",
    hours: "Café 07h–10h30 · Almoço 12h30–15h · Jantar 19h–22h30",
    action: "Ver o cardápio",
    // O café da manhã não é pedido por prato, então fica fora do destaque.
    favorites: topRated(dishes.filter((dish) => dish.priceCents), 3),
  },
  {
    href: "/gastronomia/bruma",
    photo: "bar",
    kind: "Bar",
    name: "Bruma Bar",
    text: "Coquetéis botânicos, vinhos da região e uma varanda voltada para o pôr do sol.",
    hours: "Terça a domingo · 16h–23h",
    action: "Ver a carta",
    favorites: topRated(drinks, 3),
  },
] as const;

export default function DiningPage() {
  return (
    <SitePage active="/gastronomia">
      <PageHero photo="restaurante" label="Gastronomia" title="Sabores de altitude.">
        Um encontro entre a cozinha contemporânea e os ingredientes da Mantiqueira.
      </PageHero>
      <div className="faixa grid gap-6 py-10 md:py-19 lg:grid-cols-2">
        {houses.map((house) => (
          <article key={house.href} className="painel group flex flex-col overflow-hidden">
            <Photo name={house.photo} className="h-58 md:h-83" zoom />
            <div className="flex flex-1 flex-col p-5.5 md:p-8">
              <p className="rotulo text-mata">{house.kind}</p>
              <h2 className="mt-3 text-4xl lg:text-5xl">{house.name}</h2>
              <p className="mt-4 text-suave">{house.text}</p>
              <p className="mt-3 text-sm font-semibold">{house.hours}</p>
              <h3 className="mt-7 font-sans text-sm font-semibold">Mais bem avaliados</h3>
              <ul className="mt-2 mb-7">
                {house.favorites.map((item) => (
                  <li key={item.name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-linha py-3">
                    <span className="font-titulo text-[1.375rem] leading-none text-mata">{item.name}</span>
                    <Rating rating={item.rating} reviews={item.reviews} />
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3">
                <Link href={house.href} className="botao">{house.action}</Link>
                <Link href="/contato" className="botao botao-claro" aria-label={`Consultar mesas no ${house.name}`}>Consultar mesas</Link>
              </div>
            </div>
          </article>
        ))}
        <p className="text-sm text-suave lg:col-span-2">Cardápios, valores e avaliações são ilustrativos.</p>
      </div>
    </SitePage>
  );
}
