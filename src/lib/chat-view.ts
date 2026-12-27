import { RESORT_TIME_ZONE } from "./dates";

/** O que as telas do chat conhecem. Fica fora de chat.ts, que fala com o banco. */
export type ChatMessage = { id: number; author: "guest" | "staff"; body: string; at: string };

export type Thread = {
  /** Falso enquanto ninguém escreveu nada. */
  exists: boolean;
  messages: ChatMessage[];
  /** Última mensagem que o hóspede já viu. */
  seen: number;
  /** A recepção está no horário de atendimento. */
  open: boolean;
};

export type SendResult = { message: ChatMessage } | { error: string };

export const MAX_MESSAGE = 1000;
export const OPENS_AT = 8;
export const CLOSES_AT = 20;

export function receptionIsOpen(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: RESORT_TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(now),
  );
  return hour >= OPENS_AT && hour < CLOSES_AT;
}

/** Junta o que chegou ao que já estava na tela, sem repetir e em ordem. */
export const mergeMessages = (current: ChatMessage[], incoming: ChatMessage[]) =>
  [...new Map([...current, ...incoming].map((message) => [message.id, message])).values()].sort((a, b) => a.id - b.id);

export const guestShortcuts = [
  ["Vou chegar mais tarde", "Oi! Vou chegar mais tarde no dia do check-in, por volta das "],
  ["Preciso de um berço", "Oi! Vou com um bebê. Vocês podem deixar um berço no quarto?"],
  ["Quero uma mesa no Raiz", "Oi! Quero reservar uma mesa no Raiz. O dia, a hora e o número de pessoas: "],
] as const;

export const visitorShortcuts = [
  ["Aceitam pets?", "Oi! Vocês aceitam animais de estimação?"],
  ["Tem transfer?", "Oi! Vocês buscam no aeroporto? Vou chegar por "],
  ["Qual quarto escolher?", "Oi! Queria ajuda para escolher a acomodação. Somos em "],
] as const;

export const staffShortcuts = [
  ["Horários", "O check-in é a partir das 15h e o check-out, até as 12h."],
  ["Café da manhã", "O café da manhã está incluído na sua tarifa e é servido no Raiz."],
  ["Pedido anotado", "Pedido anotado. Vamos deixar tudo pronto para a sua chegada."],
  ["Vou verificar", "Vou verificar com a equipe e já respondo por aqui."],
] as const;
