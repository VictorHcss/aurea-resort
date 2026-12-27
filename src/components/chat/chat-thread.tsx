"use client";

import { useId, useRef, useState } from "react";
import { Spinner } from "@/components/ui/submit-button";
import { MAX_MESSAGE, type ChatMessage, type SendResult, type Thread } from "@/lib/chat-view";
import { formatMoment } from "@/lib/dates";

/** Lista de mensagens e campo de escrita. Serve ao hóspede e à recepção. */
export function ChatThread({
  side,
  thread,
  offline,
  listRef,
  send,
  onSent,
  shortcuts,
  guestName = "Hóspede",
  empty,
  className = "",
  children,
}: {
  side: ChatMessage["author"];
  thread?: Thread;
  offline: boolean;
  listRef: (element: HTMLElement | null) => void;
  send: (body: string, form: FormData) => Promise<SendResult>;
  onSent: (message: ChatMessage) => void;
  shortcuts: readonly (readonly [label: string, text: string])[];
  guestName?: string;
  empty: React.ReactNode;
  className?: string;
  /** Campos extras antes da mensagem. */
  children?: React.ReactNode;
}) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const messages = thread?.messages ?? [];
  const lastAnswer = messages.findLast((message) => message.author === "staff");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !text.trim()) return field.current?.focus();
    setSending(true);
    setError(undefined);
    const result = await send(text, new FormData(event.currentTarget)).catch(() => ({
      error: "Não conseguimos enviar. Confira a conexão e tente de novo.",
    }));
    setSending(false);
    if ("error" in result) return setError(result.error);
    setText("");
    onSent(result.message);
    field.current?.focus();
  }

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      {/* column-reverse mantém a última mensagem à vista sem JavaScript. */}
      <div
        ref={listRef}
        role="log"
        aria-label="Mensagens"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-4 py-5 focus-visible:-outline-offset-2 md:px-5"
      >
        {messages.length ? (
          <ol className="mb-auto grid gap-3">
            {messages.map((message) => {
              const own = message.author === side;
              return (
                <li key={message.id} className={`flex max-w-[85%] flex-col ${own ? "items-end justify-self-end" : "items-start"}`}>
                  <span className="sr-only">{own ? "Você" : side === "guest" ? "Recepção" : guestName}:</span>
                  <p
                    className={`max-w-full rounded-2xl px-4 py-2.5 text-[0.9375rem] wrap-anywhere whitespace-pre-line ${
                      own ? "rounded-br-sm bg-mata text-white" : "rounded-bl-sm bg-areia/70"
                    }`}
                  >
                    {message.body}
                  </p>
                  <p className="mt-1 px-1 text-xs text-suave">
                    {formatMoment(new Date(message.at))}
                    {side === "staff" && message === lastAnswer && message.id <= (thread?.seen ?? 0) && " · Visto"}
                  </p>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="mb-auto text-sm text-suave">{thread || offline ? empty : <p>Abrindo a conversa…</p>}</div>
        )}
      </div>

      <form onSubmit={submit} className="grid gap-3 border-t border-linha p-4 md:px-5">
        {(side === "staff" || !messages.length) && (
          <div role="group" aria-label={side === "staff" ? "Respostas prontas" : "Sugestões"} className="flex flex-wrap gap-2">
            {shortcuts.map(([label, body]) => (
              <button
                key={label}
                type="button"
                className="min-h-9 rounded-full border border-linha bg-white px-3 text-[0.8125rem] font-medium transition-colors duration-200 hover:border-mata"
                onClick={() => {
                  setText(body);
                  field.current?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {children}
        <p role="status" className="text-sm font-medium text-erro empty:hidden">
          {error ?? (offline ? "Sem contato com o chat. Tentando de novo…" : "")}
        </p>
        <div className="flex items-end gap-2.5">
          <label htmlFor={id} className="sr-only">Mensagem</label>
          <textarea
            ref={field}
            id={id}
            value={text}
            rows={1}
            maxLength={MAX_MESSAGE}
            placeholder="Escreva sua mensagem"
            className="field-sizing-content max-h-36 min-h-11 min-w-0 flex-1 resize-none rounded-controle border border-linha bg-white px-3.5 py-2.5 text-base leading-snug outline-none placeholder:text-suave focus:border-mata focus:ring-3 focus:ring-mata/10"
            onChange={(event) => setText(event.currentTarget.value)}
            onKeyDown={(event) => {
              // No celular, Enter continua quebrando a linha.
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              if (!matchMedia("(pointer: fine)").matches) return;
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }}
          />
          <button type="submit" disabled={sending} className="botao">
            {sending && <Spinner />}
            Enviar
          </button>
        </div>
      </form>
    </div>
  );
}
