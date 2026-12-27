"use client";

import { ChatThread } from "@/components/chat/chat-thread";
import { useThread } from "@/components/chat/use-thread";
import { reply } from "@/app/recepcao/actions";
import { staffShortcuts, type Thread } from "@/lib/chat-view";

export function StaffChat({ id, name, initial }: { id: string; name: string; initial: Thread }) {
  const { thread, offline, add, setList } = useThread(`/recepcao/conversas/${id}`, initial);
  return (
    <ChatThread
      side="staff"
      className="flex-1"
      guestName={name}
      thread={thread}
      offline={offline}
      listRef={setList}
      onSent={add}
      send={(body) => reply(id, body)}
      shortcuts={staffShortcuts}
      empty={<p>Nenhuma mensagem ainda. O que você escrever aparece na página da reserva do hóspede.</p>}
    />
  );
}
