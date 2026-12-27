/**
 * Regras que o navegador confere enquanto a pessoa digita. Seguem os mesmos
 * limites e textos de `guestSchema`, que continua valendo no servidor.
 */
export const nameField = {
  autoComplete: "name",
  pattern: "\\s*\\S.+\\S\\s*",
  invalidMessage: "Escreva seu nome completo.",
} as const;

export const emailField = {
  type: "email",
  autoComplete: "email",
  pattern: ".+@.+\\..{2,}",
  invalidMessage: "Confira o e-mail: precisa ser algo como nome@exemplo.com.",
} as const;
