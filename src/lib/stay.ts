import { z } from "zod";
import { suiteSlugs } from "@/content/suites";
import { addDays, isIsoDate, nightsBetween, todayAtResort } from "./dates";

export const MIN_NIGHTS = 2;
export const MAX_NIGHTS = 21;
export const MAX_GUESTS = 6;
export const MAX_DAYS_AHEAD = 540;

export const paymentMethods = {
  credito: "Cartão de crédito",
  debito: "Cartão de débito",
  pix: "Pix",
} as const;

export type PaymentMethod = keyof typeof paymentMethods;

const isoDate = z.string().refine(isIsoDate, "Escolha uma data válida.");

export const staySchema = z
  .object({
    entrada: isoDate,
    saida: isoDate,
    hospedes: z.coerce
      .number("Informe o número de hóspedes.")
      .int("Informe o número de hóspedes.")
      .min(1, "Informe pelo menos 1 hóspede.")
      .max(MAX_GUESTS, `Recebemos até ${MAX_GUESTS} hóspedes por reserva.`),
  })
  .superRefine(({ entrada, saida }, ctx) => {
    const fail = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    const today = todayAtResort();
    const nights = nightsBetween(entrada, saida);

    if (entrada < today) fail("entrada", "A entrada já passou. Escolha outra data.");
    else if (entrada > addDays(today, MAX_DAYS_AHEAD))
      fail("entrada", "Ainda não abrimos reservas para essa data.");
    if (nights < MIN_NIGHTS)
      fail("saida", `A estadia mínima é de ${MIN_NIGHTS} noites.`);
    else if (nights > MAX_NIGHTS)
      fail("saida", `Para mais de ${MAX_NIGHTS} noites, divida em duas reservas.`);
  });

export type Stay = z.infer<typeof staySchema>;

export const guestSchema = z.object({
  suite: z.enum(suiteSlugs, "Escolha uma acomodação."),
  nome: z.string().trim().min(3, "Escreva seu nome completo.").max(120, "Use até 120 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, "Use até 200 caracteres.")
    .pipe(z.email("Confira o e-mail: precisa ser algo como nome@exemplo.com.")),
  observacoes: z.string().trim().max(500, "Use até 500 caracteres."),
});

/** Pagamento simulado: quem testa escolhe o resultado. Nenhum dado de cartão. */
export const paymentSchema = z.object({
  pagamento: z.enum(["credito", "debito", "pix"], "Escolha uma forma de pagamento."),
  cenario: z.enum(["aprovado", "recusado", "pendente"], "Escolha um resultado para simular."),
});

export type Payment = z.infer<typeof paymentSchema>;

export const messageSchema = z.object({
  nome: guestSchema.shape.nome,
  email: guestSchema.shape.email,
  assunto: z.enum(["Reservas", "Gastronomia", "Experiências", "Outro assunto"], "Escolha um assunto."),
  mensagem: z.string().trim().min(10, "Escreva pelo menos 10 caracteres.").max(1000, "Use até 1000 caracteres."),
});

export type Guest = z.infer<typeof guestSchema>;
