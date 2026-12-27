"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { writeAsVisitor } from "@/app/conversa/actions";
import { Icon } from "@/components/ui/icons";
import { visitorShortcuts } from "@/lib/chat-view";
import { ChatThread } from "./chat-thread";
import { ServiceHours } from "./service-hours";
import { useThread } from "./use-thread";

const OPEN = "aurea:abrir-conversa";

/** Abre o chat do site a partir de qualquer tela. */
export const openSiteChat = () => window.dispatchEvent(new Event(OPEN));

/** A reserva tem o próprio chat, e a recepção atende do outro lado. */
export function SiteChat() {
  const path = usePathname();
  return /^\/(recepcao|reserva)(\/|$)/.test(path) ? null : <Widget />;
}

function Widget() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { thread, offline, add, setList } = useThread("/conversa");
  const unread = open
    ? 0
    : (thread?.messages.filter((message) => message.author === "staff" && message.id > thread.seen).length ?? 0);

  useEffect(() => {
    const show = () => {
      const panel = dialog.current;
      if (!panel || panel.open) return;
      // No celular ocupa a tela toda e prende o foco; no computador fica ao lado.
      if (matchMedia("(min-width: 40rem)").matches) panel.show();
      else panel.showModal();
      setOpen(true);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openSiteChat}
        className={`botao fixed right-4 bottom-4 z-20 rounded-full border-white/25 shadow-painel max-sm:size-14 max-sm:p-0 sm:px-5 md:right-6 md:bottom-6 ${open ? "invisible" : ""}`}
      >
        <Icon name="chat" />
        <span className="max-sm:sr-only">Fale com o hotel</span>
        {unread > 0 && (
          <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-ouro-claro px-1.5 text-xs text-noite max-sm:absolute max-sm:-top-1 max-sm:-right-1">
            {unread}
            <span className="sr-only">{unread === 1 ? " mensagem nova" : " mensagens novas"}</span>
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="chat-titulo"
        onClose={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") dialog.current?.close();
        }}
        className="fixed inset-0 z-30 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-white text-grafite open:flex sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(38rem,calc(100dvh-3rem))] sm:w-96 sm:animate-surgir sm:rounded-painel sm:border sm:border-linha sm:shadow-2xl"
      >
        <header className="escuro flex items-start justify-between gap-4 bg-mata py-4 pr-3 pl-5 text-white">
          <div>
            <h2 id="chat-titulo" className="text-[1.75rem] text-white">Fale com o hotel</h2>
            <ServiceHours open={thread?.open} className="mt-2" />
          </div>
          <button
            type="button"
            aria-label="Fechar conversa"
            onClick={() => dialog.current?.close()}
            className="grid size-11 shrink-0 place-items-center rounded-controle hover:bg-white/10"
          >
            <Icon name="close" />
          </button>
        </header>
        <ChatThread
          side="guest"
          className="flex-1"
          thread={thread}
          offline={offline}
          listRef={setList}
          onSent={add}
          send={(body, form) => writeAsVisitor(body, String(form.get("nome") ?? ""))}
          shortcuts={visitorShortcuts}
          empty={
            <>
              <p className="text-base font-medium text-grafite">Oi! Como podemos ajudar?</p>
              <p className="mt-2">
                Pergunte sobre quartos, datas ou o restaurante. A conversa fica guardada neste navegador por 30 dias e
                acompanha a sua reserva, se você fizer uma.
              </p>
            </>
          }
        >
          {thread && !thread.exists && (
            <input
              name="nome"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              aria-label="Seu nome"
              placeholder="Seu nome"
              className="min-h-11 rounded-controle border border-linha bg-white px-3.5 text-base outline-none placeholder:text-suave focus:border-mata focus:ring-3 focus:ring-mata/10"
            />
          )}
        </ChatThread>
      </dialog>
    </>
  );
}
