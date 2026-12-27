"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { pickStayDay, type StayEnd, type StayRange } from "@/lib/calendar";
import { addDays, formatCompactDate, formatDateRange, nightsBetween } from "@/lib/dates";
import { MAX_DAYS_AHEAD, MAX_NIGHTS, MIN_NIGHTS } from "@/lib/stay";

const ends = [["entrada", "Check-in"], ["saida", "Check-out"]] as const;

/** Entrada e saída da estadia: as regras da reserva em cima do calendário. */
export function StayDates({
  range,
  onChange,
  today,
}: {
  range: StayRange;
  onChange: (range: StayRange) => void;
  /** Vazio no HTML do servidor, que não sabe que dia é para quem lê. */
  today: string;
}) {
  const [editing, setEditing] = useState<StayEnd>("entrada");
  const { entrada, saida } = range;
  const lastIn = today && addDays(today, MAX_DAYS_AHEAD);

  function isBlocked(day: string) {
    if (day < today) return true;
    if (editing === "entrada" || day <= entrada) return day > lastIn;
    const nights = nightsBetween(entrada, day);
    return nights < MIN_NIGHTS || nights > MAX_NIGHTS;
  }

  const nights = today && nightsBetween(entrada, saida);
  return (
    <div role="group" aria-label="Datas da estadia">
      <input type="hidden" name="entrada" value={entrada} />
      <input type="hidden" name="saida" value={saida} />
      <div className="grid grid-cols-2 gap-3">
        {ends.map(([end, label]) => (
          <button
            key={end}
            type="button"
            aria-pressed={editing === end}
            onClick={() => setEditing(end)}
            className="campo focus-visible:outline-offset-4"
          >
            <span className="campo-rotulo">{label}</span>
            <span className="block px-3.5 pt-6 pb-2 font-medium whitespace-nowrap max-sm:text-[0.9375rem]">
              {today ? (
                <span key={range[end]} className="inline-block animate-surgir [animation-duration:260ms]">
                  {formatCompactDate(range[end]).slice(0, -5)}
                  {/* Em telas estreitas o ano fica só no resumo do período. */}
                  <span className="max-[25rem]:sr-only"> {range[end].slice(0, 4)}</span>
                </span>
              ) : "\u00a0"}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 mb-2 text-sm text-suave" aria-live="polite">
        {editing === "entrada" ? "Toque no dia da sua chegada." : `Agora, o dia da saída: de ${MIN_NIGHTS} a ${MAX_NIGHTS} noites.`}
      </p>
      <div className="min-h-88">
        {today && (
          <Calendar
            start={entrada}
            end={saida}
            today={today}
            first={today}
            last={addDays(lastIn, MAX_NIGHTS)}
            previewing={editing === "saida"}
            isBlocked={isBlocked}
            onPick={(day) => {
              const picked = pickStayDay(range, editing, day, { min: MIN_NIGHTS, max: MAX_NIGHTS });
              onChange(picked.range);
              setEditing(picked.next);
            }}
          />
        )}
      </div>
      <p aria-live="polite" className="mt-3 flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-controle bg-areia/60 px-3.5 py-3 text-sm">
        {today && (
          <>
            <span className="font-medium">{formatDateRange(entrada, saida)}</span>
            <strong className="font-semibold text-mata">{nights} noites</strong>
          </>
        )}
      </p>
    </div>
  );
}
