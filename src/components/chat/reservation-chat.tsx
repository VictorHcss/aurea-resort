"use client";

import { writeAsGuest } from "@/app/conversa/actions";
import { guestShortcuts, type Thread } from "@/lib/chat-view";
import { ChatThread } from "./chat-thread";
import { ServiceHours } from "./service-hours";
import { useThread } from "./use-thread";

export function ReservationChat({ id, initial }: { id: string; initial: Thread }) {
  const { thread, offline, add, setList } = useThread(`/reserva/${id}/conversa`, initial);
  return (
    <section id="conversa" aria-labelledby="conversa-titulo" className="painel scroll-mt-6 animate-surgir overflow-hidden [animation-delay:200ms]">
      <header className="border-b border-linha p-5.5 md:px-8 md:py-6">
        <h2 id="conversa-titulo" className="text-[2.125rem]">Fale com a recepção</h2>
        <ServiceHours open={thread?.open} className="mt-2.5 text-suave" />
      </header>
      <ChatThread
        side="guest"
        className="h-112"
        thread={thread}
        offline={offline}
        listRef={setList}
        onSent={add}
        send={(body) => writeAsGuest(id, body)}
        shortcuts={guestShortcuts}
        empty={<p>Conte o que podemos preparar para você. A equipe já vê os dados da sua reserva, e a resposta aparece aqui.</p>}
      />
    </section>
  );
}
