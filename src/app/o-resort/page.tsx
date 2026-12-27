import type { Metadata } from "next";
import { FeatureList } from "@/components/site/feature-list";
import { PageHero, SitePage } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: "O Resort",
  description: "Pedra, madeira e mata: conheça a arquitetura, o spa e os espaços do Áurea Resort.",
};

export default function ResortPage() {
  return (
    <SitePage active="/o-resort">
      <PageHero photo="resort" label="O Resort" title="Um refúgio na Mantiqueira.">
        Arquitetura, natureza e um jeito mais atento de receber.
      </PageHero>
      <FeatureList
        label="O Resort"
        action="Falar com a equipe"
        items={[
          {
            photo: "arquitetura",
            title: "Da paisagem, o projeto",
            text: "O Áurea nasceu para se integrar à mata. Pedra e madeira locais marcam os espaços, abertos para as montanhas.",
            hours: "Serra da Mantiqueira · Minas Gerais",
            note: "Jardins, mirantes e caminhos ao ar livre.",
          },
          {
            photo: "spa",
            title: "Spa e movimento",
            text: "Spa com piscina térmica, sauna seca e espaços de descanso; academia com equipamentos de cardio e força.",
            hours: "Spa 10h–19h · Academia 06h–22h",
            note: "Piscina externa aquecida · 08h–20h.",
          },
          {
            photo: "aurea",
            title: "Espaços para ficar",
            text: "Da piscina às varandas, a paisagem acompanha cada momento da estadia.",
            hours: "Piscinas, varandas e jardins",
            note: "Arquitetura, lazer e conforto em meio à mata.",
          },
        ]}
      />
    </SitePage>
  );
}
