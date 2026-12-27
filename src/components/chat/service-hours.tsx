import { CLOSES_AT, OPENS_AT } from "@/lib/chat-view";

/** Diz quando esperar resposta. `open` vem do servidor, no horário do resort. */
export function ServiceHours({ open, className = "" }: { open?: boolean; className?: string }) {
  return (
    <p className={`flex items-center gap-2 text-[0.8125rem] ${className}`}>
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${open ? "bg-[#7cc49b]" : "bg-ouro"}`} />
      {open === false ? `Voltamos às ${OPENS_AT}h. Pode deixar sua mensagem.` : `Atendimento das ${OPENS_AT}h às ${CLOSES_AT}h`}
    </p>
  );
}
