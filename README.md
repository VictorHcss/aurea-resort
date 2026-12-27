# Áurea Resort

Site e sistema de reservas de um resort fictício na Serra da Mantiqueira, feito como projeto de portfólio.

![Página inicial do Áurea Resort](docs/inicio.png)

## O que dá para fazer

- Conhecer o resort: acomodações com filtros, gastronomia, experiências e contato.
- Buscar por datas e número de hóspedes, com vagas e preço total consultados na hora.
- Reservar em seis etapas, com pagamento simulado: aprovado, pendente ou recusado.
- Voltar à reserva com e-mail e código, compensar um pagamento pendente e cancelar no prazo.

| Acomodações | Reserva |
| --- | --- |
| ![Lista de acomodações com filtros](docs/acomodacoes.png) | ![Etapa de pagamento simulado](docs/pagamento.png) |

## Tecnologias

Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Drizzle ORM e Zod. O layout foi desenhado no Figma.

## Como rodar

Você precisa de Node 20.9 ou mais novo e do Docker.

```bash
npm install
cp .env.example .env
npm run dev
```

Com o Docker aberto, `npm run dev` sobe o banco, aplica as migrações, cadastra as 15 unidades e inicia o site em http://localhost:3000. Front e back rodam no mesmo processo do Next.js.

O Postgres usa a porta 5433, para não brigar com outro que já esteja na 5432.

## Decisões técnicas

**Um quarto nunca é vendido duas vezes.** Uma constraint `EXCLUDE USING gist` no Postgres recusa duas reservas confirmadas da mesma unidade em noites que se cruzam. Sozinha, ela tinha um efeito colateral: sob disputa, pedidos simultâneos se recusavam mutuamente e sobrava quarto vazio. Por isso cada reserva pega antes um lock transacional por acomodação (`pg_advisory_xact_lock`). Um teste dispara 12 pedidos ao mesmo tempo para 4 unidades e exige exatamente 4 reservas. Veja [`src/lib/reservations.ts`](src/lib/reservations.ts) e [`drizzle/0001_no_overlap.sql`](drizzle/0001_no_overlap.sql).

**Os componentes são separados por perfil.** [`src/components/ui`](src/components/ui) tem a base comum (campos, calendário, selos, botões) e não conhece reservas; `hospede` e `site` montam as telas em cima dela. Uma futura área da recepção ganha a própria pasta e reaproveita a base, e os estados da reserva já ficam em um só lugar, [`src/lib/reservation-view.ts`](src/lib/reservation-view.ts). O calendário e as animações são feitos sem biblioteca, funcionam pelo teclado e respeitam quem prefere menos movimento.

**As páginas de conteúdo não dependem do banco.** Textos e preços ficam em [`src/content`](src/content). O banco guarda unidades, reservas e mensagens. Se ele cair, o site continua no ar e a busca explica o que houve.

**O preço é sempre calculado no servidor.** O formulário envia datas e acomodação, nunca valores.

**O pagamento é simulado e não pede dados de cartão.** Quem testa escolhe o resultado. Um pagamento recusado não ocupa a unidade; um pendente a segura.

**Datas são datas, não instantes.** A estadia circula como `AAAA-MM-DD`, e "hoje" é sempre o dia no resort, seja qual for o fuso de quem acessa.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Banco, back e front juntos |
| `npm run dev:site` | Só o Next.js, sem mexer no banco |
| `npm run build` e `npm start` | Versão de produção |
| `npm run lint` e `npm run typecheck` | Análise estática |
| `npm test` | Testes de datas e preços |
| `npm run test:db` | Testes de reserva, concorrência e pagamento (exige o banco) |
| `npm run db:generate` | Gera uma migração a partir do schema |

## Publicar

Funciona na Vercel ou em qualquer servidor Node. Defina `DATABASE_URL` com um Postgres que aceite a extensão `btree_gist` e rode `npm run db:setup` uma vez apontando para ele.

## Limites conhecidos

Não há cobrança real, envio de e-mail, conta com senha, painel da equipe nem limite de tentativas nos formulários.
