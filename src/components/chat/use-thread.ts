"use client";

import { useCallback, useEffect, useState } from "react";
import { mergeMessages, type ChatMessage, type Thread } from "@/lib/chat-view";

const NEAR = 4_000;
const FAR = 30_000;

/**
 * Mantém uma conversa em dia. Com a lista à vista, busca novidades a cada
 * poucos segundos; fora da tela, bem mais devagar; com a aba escondida, para.
 */
export function useThread(url: string, initial?: Thread) {
  const [thread, setThread] = useState(initial);
  const [offline, setOffline] = useState(false);
  const [list, setList] = useState<HTMLElement | null>(null);
  const exists = thread?.exists ?? false;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let loading = false;
    let visible = false;
    let cursor = 0;

    async function load() {
      clearTimeout(timer);
      if (stopped || loading || document.hidden) return;
      loading = true;
      let found = exists;
      try {
        const response = await fetch(`${url}?depois=${cursor}${visible ? "&visto=1" : ""}`, { cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const next: Thread = await response.json();
        if (stopped) return;
        found = next.exists;
        cursor = next.messages.at(-1)?.id ?? cursor;
        setThread((current) => ({ ...next, messages: mergeMessages(current?.messages ?? [], next.messages) }));
        setOffline(false);
      } catch {
        if (!stopped) setOffline(true);
      } finally {
        loading = false;
      }
      // Sem conversa e sem ninguém olhando, não há o que buscar.
      if (!stopped && (visible || found)) timer = setTimeout(load, visible ? NEAR : FAR);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      load();
    });
    if (list) observer.observe(list);
    document.addEventListener("visibilitychange", load);
    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", load);
    };
  }, [url, list, exists]);

  const add = useCallback(
    (message: ChatMessage) =>
      setThread((current) => ({
        seen: 0,
        open: true,
        ...current,
        exists: true,
        messages: mergeMessages(current?.messages ?? [], [message]),
      })),
    [],
  );

  return { thread, offline, add, setList };
}
