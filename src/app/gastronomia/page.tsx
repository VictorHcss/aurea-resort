import type { Metadata } from "next";
import { FeatureList } from "@/components/site/feature-list";
import { PageHero, SitePage } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: "Gastronomia",
  description: "Raiz Restaurante e Bruma Bar: cozinha de estação e coquetéis botânicos na Mantiqueira.",
};

export default function DiningPage() {
  return (
    <SitePage active="/gastronomia">
      <PageHero photo="restaurante" label="Gastronomia" title="Sabores de altitude.">
        Um encontro entre a cozinha contemporânea e os ingredientes da Mantiqueira.
      </PageHero>
      <FeatureList
        label="Gastronomia"
        action="Consultar mesas"
        items={[
          {
            photo: "restaurante",
            title: "Raiz Restaurante",
            text: "Cozinha de estação, de pequenos produtores e da nossa horta.",
            hours: "Café 07h–10h30 · Almoço 12h30–15h · Jantar 19h–22h30",
            note: "Menu ilustrativo: truta da serra, risoto de cogumelos e pudim de baunilha.",
          },
          {
            photo: "bar",
            title: "Bruma Bar",
            text: "Coquetéis botânicos, vinhos da região e uma varanda voltada para o pôr do sol.",
            hours: "Terça a domingo · 16h–23h",
            note: "Carta ilustrativa: Negroni da Serra, Bruma Collins e kombucha de capim-limão.",
          },
        ]}
      />
    </SitePage>
  );
}
