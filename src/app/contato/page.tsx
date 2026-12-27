import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { Photo } from "@/components/ui/photo";
import { PageHero, SitePage } from "@/components/site/site-chrome";
import { CONTACT_EMAIL } from "@/content/contact";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a equipe do Áurea Resort e veja as perguntas frequentes.",
};

const questions = [
  ["Quais são os horários de entrada e saída?", "Check-in a partir das 15h; check-out até as 12h."],
  ["O café da manhã está incluído?", "Sim. Todas as tarifas incluem café da manhã no Raiz."],
  ["É possível reservar uma mesa sem estar hospedado?", "Sim, mediante disponibilidade. Envie uma mensagem à equipe."],
];

export default function ContactPage() {
  return (
    <SitePage active="/contato">
      <PageHero label="Fale com a gente" title="Contato">
        A equipe Áurea está à disposição antes, durante e depois da sua estadia.
      </PageHero>
      <div className="faixa py-10 md:py-19">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          <section aria-labelledby="ajuda">
            <h2 id="ajuda" className="mb-6 text-[2.6875rem] lg:text-[3.375rem]">Como podemos ajudar?</h2>
            <ContactForm />
          </section>
          <section aria-labelledby="local">
            <Photo name="experiencia" className="h-58 rounded-painel md:h-75" preload />
            <h2 id="local" className="mt-6 text-4xl">Serra da Mantiqueira, MG</h2>
            <p className="mt-4 text-sm text-suave">Estrada da Vista, km 12 (endereço ilustrativo)</p>
            <p className="mt-2 text-sm text-suave">Diariamente, 08h–20h · (35) 0000-2027</p>
            <p className="mt-2 text-sm font-semibold">{CONTACT_EMAIL}</p>
          </section>
        </div>
        <section aria-labelledby="perguntas" className="mt-14">
          <h2 id="perguntas" className="text-[2.6875rem] lg:text-[3.375rem]">Perguntas frequentes</h2>
          <dl className="mt-6 grid gap-4">
            {questions.map(([question, answer]) => (
              <div key={question} className="rounded-painel border border-linha bg-white p-4 md:p-5">
                <dt className="font-semibold text-mata">{question}</dt>
                <dd className="mt-1.5 text-sm">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </SitePage>
  );
}
