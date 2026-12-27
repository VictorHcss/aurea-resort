import type { Metadata } from "next";
import { FeatureList } from "@/components/site/feature-list";
import { PageHero, SitePage } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: "Experiências",
  description: "Trilha guiada entre araucárias, circuito termal e degustação de vinhos de altitude.",
};

export default function ExperiencesPage() {
  return (
    <SitePage active="/experiencias">
      <PageHero photo="experiencia" label="Experiências" title="O melhor de ir devagar.">
        Da primeira caminhada ao último banho, viva a serra no seu ritmo.
      </PageHero>
      <FeatureList
        label="Experiências"
        action="Falar com a equipe"
        items={[
          {
            photo: "experiencia",
            title: "Trilha das Araucárias",
            text: "Percurso guiado de 3 km, de dificuldade leve, com parada para observar as copas.",
            hours: "Diariamente às 08h · 90 min",
            note: "Agendamento com a equipe.",
          },
          {
            photo: "spa",
            title: "Rituais do Áurea",
            text: "Circuito termal e massagem com óleos botânicos em cabines voltadas para a floresta.",
            hours: "10h–19h · Sessões de 60 min",
            note: "Experiência para maiores de 16 anos.",
          },
          {
            photo: "bar",
            title: "Degustação na varanda",
            text: "Vinhos de altitude harmonizados com queijos de produtores da Mantiqueira.",
            hours: "Sextas e sábados às 17h30",
            note: "Vagas limitadas.",
          },
        ]}
      />
    </SitePage>
  );
}
