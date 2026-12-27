import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { changeConversation } from "@/app/recepcao/actions";
import { LiveRefresh } from "@/components/recepcao/live-refresh";
import { PanelLoading, PanelTitle, pill } from "@/components/recepcao/panel";
import { StaffChat } from "@/components/recepcao/staff-chat";
import { Badge } from "@/components/ui/badge";
import { getConversation, getInbox, readThread } from "@/lib/chat";
import { formatDateRange, formatMoment } from "@/lib/dates";
import { requireStaff } from "@/lib/staff-session";

export const metadata: Metadata = { title: "Mensagens" };

export default function MessagesPage({ searchParams }: PageProps<"/recepcao/mensagens">) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/recepcao/mensagens">, "searchParams">) {
  await requireStaff();
  const { conversa, ver } = await searchParams;
  const all = ver === "todas";
  const selected = z.uuid().safeParse(conversa).data;
  const [inbox, conversation] = await Promise.all([
    getInbox(all),
    selected ? getConversation(selected) : undefined,
  ]);
  const thread = conversation && (await readThread(conversation));
  const to = (query: { ver?: "todas"; conversa?: string }) => ({ pathname: "/recepcao/mensagens" as const, query });
  const view = all ? { ver: "todas" as const } : {};

  return (
    <>
      <LiveRefresh />
      {/* No celular, a conversa aberta fica com a tela toda. */}
      <div className={conversation ? "max-lg:hidden" : ""}>
        <PanelTitle title="Mensagens" detail="Conversas com hóspedes e visitantes do site" />
      </div>
      <div className="grid gap-5 lg:h-[calc(100dvh-13.5rem)] lg:min-h-136 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section aria-label="Conversas" className={`flex min-h-0 flex-col ${conversation ? "max-lg:hidden" : ""}`}>
          <nav aria-label="Filtrar conversas" className="mb-4 flex flex-wrap gap-2">
            <Link href={to({})} aria-current={all ? undefined : "page"} className={pill}>Sem resposta</Link>
            <Link href={to({ ver: "todas" })} aria-current={all ? "page" : undefined} className={pill}>Todas</Link>
          </nav>
          {inbox.length ? (
            <ul className="painel min-h-0 overflow-y-auto">
              {inbox.map((item) => (
                <li key={item.id} className="border-t border-linha first:border-0">
                  <Link
                    href={to({ ...view, conversa: item.id })}
                    aria-current={item.id === selected ? "true" : undefined}
                    className="block px-4 py-3.5 transition-colors duration-200 hover:bg-papel focus-visible:-outline-offset-2 aria-[current]:bg-menta"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 font-semibold">
                        {item.awaitingReply && <span className="size-2 shrink-0 rounded-full bg-ouro"><span className="sr-only">Sem resposta:</span></span>}
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-suave tabular-nums">{formatMoment(item.lastMessageAt)}</span>
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-mata">
                      {item.unit ? `Reserva · ${item.unit}` : (item.subject ?? "Ainda sem reserva")}
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm wrap-anywhere text-suave">{item.preview}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="painel p-5.5 text-suave">{all ? "Nenhuma conversa ainda." : "Tudo respondido. Ninguém espera por você."}</p>
          )}
        </section>

        {conversation && thread ? (
          <section aria-labelledby="conversa-nome" className="painel flex min-h-0 flex-col overflow-hidden max-lg:h-[calc(100dvh-11.5rem)] max-lg:min-h-112">
            <header className="border-b border-linha px-4 py-4 md:px-5">
              <Link href={to(view)} className="-mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-mata lg:hidden">← Conversas</Link>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="conversa-nome" className="font-sans text-lg leading-snug font-semibold wrap-anywhere">{conversation.name}</h2>
                  <p className="mt-0.5 text-[0.8125rem] wrap-anywhere text-suave">
                    {conversation.checkIn && conversation.checkOut
                      ? `${conversation.unit} · ${formatDateRange(conversation.checkIn, conversation.checkOut)}`
                      : ["Ainda sem reserva", conversation.subject, conversation.email].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {conversation.reservationId && (
                    <Link href={`/recepcao/reservas/${conversation.reservationId}`} className="botao botao-claro">Ver reserva</Link>
                  )}
                  {conversation.awaitingReply ? (
                    <form action={changeConversation}>
                      <input type="hidden" name="id" value={conversation.id} />
                      <button type="submit" name="espera" value="nao" className="botao botao-claro">Marcar como resolvida</button>
                    </form>
                  ) : (
                    thread.messages.length > 0 && <Badge tone="sucesso">Em dia</Badge>
                  )}
                </div>
              </div>
            </header>
            <StaffChat key={conversation.id} id={conversation.id} name={conversation.name} initial={thread} />
          </section>
        ) : (
          <p className="painel grid place-items-center p-8 text-center text-suave max-lg:hidden">
            {selected ? "Esta conversa não existe mais." : "Escolha uma conversa para ler e responder."}
          </p>
        )}
      </div>
    </>
  );
}
