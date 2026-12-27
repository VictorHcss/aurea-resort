"use client";

import { useId, useRef } from "react";

export type Tab<K extends string> = { key: K; label: string; hint?: string };

/** Abas com setas, Home e End. O conteúdo da aba ativa vem em `children`. */
export function Tabs<K extends string>({
  label,
  tabs,
  active,
  onChange,
  children,
}: {
  label: string;
  tabs: Tab<K>[];
  active: K;
  onChange: (key: K) => void;
  children: React.ReactNode;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(event: React.KeyboardEvent) {
    const now = tabs.findIndex(({ key }) => key === active);
    const next = {
      ArrowLeft: (now - 1 + tabs.length) % tabs.length,
      ArrowRight: (now + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(tabs[next].key);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  }

  return (
    <>
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid auto-cols-fr grid-flow-col border-b border-linha">
        {tabs.map(({ key, label: text, hint }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${id}-${key}`}
            aria-selected={key === active}
            aria-controls={`${id}-painel`}
            tabIndex={key === active ? 0 : -1}
            onClick={() => onChange(key)}
            className="relative px-2 py-3.5 text-suave transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:scale-x-0 after:bg-ouro after:transition-transform after:duration-300 after:ease-suave hover:text-mata focus-visible:-outline-offset-2 aria-selected:text-mata aria-selected:after:scale-x-100"
          >
            <span className="block font-titulo text-[1.375rem] leading-none font-medium sm:text-[1.75rem]">{text}</span>
            {hint && <span className="mt-1.5 block text-xs">{hint}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-painel`} aria-labelledby={`${id}-${active}`}>{children}</div>
    </>
  );
}
