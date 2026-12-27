"use client";

import { useEffect, useRef, useState } from "react";
import { addMonths, formatMonth, monthGrid, monthOf, sameDayIn } from "@/lib/calendar";
import { addDays, formatFullDate, weekday } from "@/lib/dates";
import { Icon } from "./icons";

const weekdays = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

/**
 * Calendário de período. Não conhece reservas: quem usa diz o que está
 * bloqueado e o que fazer com o dia escolhido. Mostra dois meses quando o
 * espaço em volta permite.
 */
export function Calendar({
  start,
  end,
  today,
  first,
  last,
  previewing,
  isBlocked,
  onPick,
}: {
  start: string;
  end: string;
  today: string;
  first: string;
  last: string;
  /** Pinta o caminho do início até o dia sob o cursor. */
  previewing: boolean;
  isBlocked: (day: string) => boolean;
  onPick: (day: string) => void;
}) {
  const [cursor, setCursor] = useState(start >= first && start <= last ? start : first);
  const [view, setView] = useState(monthOf(cursor));
  const [forward, setForward] = useState(true);
  const [hover, setHover] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const touch = useRef<{ x: number; y: number }>(null);

  const previewEnd = previewing && hover > start && !isBlocked(hover) ? hover : "";
  const canGoBack = view > monthOf(first);
  const canGoOn = view < monthOf(last);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    root.current?.querySelector<HTMLElement>(`[data-dia="${cursor}"]`)?.focus();
  }, [cursor, view]);

  function show(month: string) {
    if (month < monthOf(first) || month > monthOf(last) || month === view) return;
    setForward(month > view);
    setView(month);
    // Sem isto, o Tab poderia não achar nenhum dia no mês visível.
    const day = sameDayIn(month, cursor);
    setCursor(day < first ? first : day > last ? last : day);
  }

  function moveTo(day: string) {
    const target = day < first ? first : day > last ? last : day;
    const month = monthOf(target);
    const twoMonths = Boolean(second.current?.offsetParent);
    if (month < view || month > (twoMonths ? addMonths(view, 1) : view)) {
      setForward(month > view);
      setView(month);
    }
    moveFocus.current = true;
    setCursor(target);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const day = (event.target as HTMLElement).dataset.dia;
    if (!day) return;
    const month = monthOf(day);
    const target = {
      ArrowLeft: addDays(day, -1),
      ArrowRight: addDays(day, 1),
      ArrowUp: addDays(day, -7),
      ArrowDown: addDays(day, 7),
      Home: addDays(day, -weekday(day)),
      End: addDays(day, 6 - weekday(day)),
      PageUp: sameDayIn(addMonths(month, -1), day),
      PageDown: sameDayIn(addMonths(month, 1), day),
    }[event.key];
    if (!target) return;
    event.preventDefault();
    moveTo(target);
  }

  const month = (value: string) => (
    <table role="grid" aria-label={formatMonth(value)} className="w-full table-fixed border-collapse">
      <caption className="h-11 content-center font-titulo text-[1.625rem] leading-none text-mata first-letter:uppercase">
        {formatMonth(value)}
      </caption>
      <thead>
        <tr>
          {weekdays.map((name) => (
            <th key={name} scope="col" abbr={name} className="h-9 text-xs font-semibold text-suave uppercase">
              {name[0]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthGrid(value).map((week, i) => (
          <tr key={i}>
            {week.map((day, j) => day ? dayCell(day) : <td key={j} className="h-11 p-0" />)}
          </tr>
        ))}
      </tbody>
    </table>
  );

  function dayCell(day: string) {
    const until = previewEnd || end;
    const edge = day === start || day === until;
    const inside = day > start && day < until;
    const blocked = isBlocked(day);
    const role = day === start ? ", início" : day === end ? ", fim" : "";
    // A faixa liga as pontas por trás dos dias e arredonda nas laterais.
    const band = inside
      ? "before:inset-x-0"
      : day === start && until > start
        ? "before:left-1/2 before:right-0"
        : day === until && until > start
          ? "before:left-0 before:right-1/2"
          : "before:hidden";
    return (
      <td
        key={day}
        role="gridcell"
        aria-selected={day === start || day === end || (day > start && day < end)}
        className={`relative h-11 p-0 text-center before:absolute before:inset-y-1 before:transition-colors before:duration-150 ${band} ${previewEnd ? "before:bg-areia" : "before:bg-menta"} first:before:rounded-l-full last:before:rounded-r-full`}
      >
        <button
          type="button"
          data-dia={day}
          tabIndex={day === cursor ? 0 : -1}
          aria-label={`${formatFullDate(day)}${day === today ? ", hoje" : ""}${role}`}
          aria-disabled={blocked}
          onClick={() => {
            if (blocked) return;
            setCursor(day);
            setHover("");
            onPick(day);
          }}
          onPointerEnter={(event) => event.pointerType === "mouse" && setHover(day)}
          onFocus={() => setHover(day)}
          className={`relative mx-auto grid size-10 place-items-center rounded-full text-sm tabular-nums transition duration-150 focus-visible:outline-offset-1 ${
            edge
              ? "bg-mata font-semibold text-white"
              : blocked
                ? `cursor-not-allowed ${inside ? "text-suave" : "text-suave/45 line-through decoration-suave/30"}`
                : "font-medium hover:bg-mata/10 hover:ring-1 hover:ring-mata active:scale-90"
          }`}
        >
          {Number(day.slice(8))}
          {day === today && (
            <span aria-hidden="true" className={`absolute bottom-1 size-1 rounded-full ${edge ? "bg-ouro-claro" : "bg-ouro"}`} />
          )}
        </button>
      </td>
    );
  }

  const arrow =
    "absolute top-0 z-10 grid size-11 place-items-center rounded-full text-mata transition duration-200 hover:bg-menta active:scale-90 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 aria-disabled:hover:bg-transparent";

  return (
    <div
      ref={root}
      className="@container relative overflow-hidden"
      onKeyDown={onKeyDown}
      onPointerLeave={() => setHover("")}
      onTouchStart={(event) => {
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(addMonths(view, dx < 0 ? 1 : -1));
      }}
    >
      <button type="button" className={`${arrow} left-0`} aria-label="Mês anterior" aria-disabled={!canGoBack} onClick={() => show(addMonths(view, -1))}>
        <Icon name="chevronLeft" />
      </button>
      <button type="button" className={`${arrow} right-0`} aria-label="Próximo mês" aria-disabled={!canGoOn} onClick={() => show(addMonths(view, 1))}>
        <Icon name="chevronRight" />
      </button>
      <p className="sr-only" aria-live="polite">{formatMonth(view)}</p>
      <div
        key={view}
        style={{ "--de": forward ? "1.5rem" : "-1.5rem" } as React.CSSProperties}
        className="grid animate-mes gap-x-8 @xl:grid-cols-2"
      >
        <div>{month(view)}</div>
        <div ref={second} className="hidden @xl:block">{month(addMonths(view, 1))}</div>
      </div>
    </div>
  );
}
