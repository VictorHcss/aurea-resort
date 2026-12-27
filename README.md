# Áurea Resort

Site, reservas e recepção de um resort fictício na Serra da Mantiqueira. O hóspede escolhe as datas, reserva e acompanha a estadia; a equipe recebe essa reserva em um painel próprio, com check-in, check-out e mapa de ocupação. Os dois lados conversam por um chat dentro do site.

Projeto de portfólio: o sistema funciona de ponta a ponta, mas o pagamento é simulado e o hotel não existe.

**Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · Zod**

[O que tem aqui](#o-que-tem-aqui) · [Como rodar](#como-rodar) · [Acesso da recepção](#acesso-da-recepção) · [Decisões técnicas](#decisões-técnicas) · [Estrutura](#estrutura) · [Comandos](#comandos) · [Publicar](#publicar) · [Limites](#limites-conhecidos)

---

## O que tem aqui

### Para quem visita

| Página | O que oferece |
| --- | --- |
| **Acomodações** | Suítes e villas, com filtros por capacidade, categoria e valor |
| **Raiz Restaurante** | Cardápio por momento do dia, restrições que se somam, alergênicos e menu degustação |
| **Bruma Bar** | Carta de drinks por sabor, petiscos e vinhos em taça |
| **Experiências, O Resort e Contato** | Conteúdo do hotel e um formulário que abre uma conversa |
| **Fale com o hotel** | Chat em todas as páginas públicas, sem cadastro |

### Para quem se hospeda

- **Reserva em seis etapas**, com calendário próprio e vagas e preço consultados na hora.
- **Pagamento simulado** com três resultados: aprovado, pendente ou recusado.
- **Área do hóspede** com e-mail e código: contagem para a viagem, linha do tempo, compensação do pagamento e cancelamento no prazo.
- **Chat com a recepção** na página da reserva. Quem já conversava antes de reservar continua a mesma conversa.

### Para quem trabalha na recepção

| Tela | O que resolve |
| --- | --- |
| **Hoje** | Chegadas, saídas, ocupação da noite e o que está pendente |
| **Reservas** | Busca por nome, e-mail, código ou unidade, com filtros por situação |
| **Detalhe da reserva** | Pagamento, check-in, check-out, cancelamento e desfazer o último registro |
| **Ocupação** | As 15 unidades em um mapa de 14 dias |
| **Mensagens** | Conversas com hóspedes e visitantes, respostas prontas e aviso de "visto" |

---

## Como rodar

Você precisa de **Node 20.9 ou mais novo** e do **Docker** aberto.

```bash
npm install
cp .env.example .env
npm run dev
```

O último comando sobe o banco, aplica as migrações, cadastra as unidades e o acesso da recepção, e abre o site em **http://localhost:3000**.

Para ver o painel com movimento, preencha o banco com reservas e conversas de exemplo em torno do dia de hoje:

```bash
npm run db:demo
```

Rodar de novo renova os exemplos. `npm run db:demo -- --limpar` apaga só o que esse comando criou.

> O Postgres usa a porta **5433**, para não brigar com outro que já esteja na 5432.

---

## Acesso da recepção

A entrada fica em **http://localhost:3000/recepcao**, e também no rodapé do site, em "Área da equipe".

O e-mail e a senha são os valores de `RECEPCAO_EMAIL` e `RECEPCAO_SENHA` no seu arquivo `.env`. Para trocar a senha, mude o arquivo e rode `npm run db:setup`: as sessões abertas são encerradas.

O hóspede não tem senha. Ele entra em `/area-do-hospede` com o e-mail e o código da reserva.

---

## Decisões técnicas

### Um quarto nunca é vendido duas vezes

Uma constraint `EXCLUDE USING gist` no Postgres recusa duas reservas confirmadas da mesma unidade em noites que se cruzam. Sozinha, ela tinha um efeito colateral: sob disputa, pedidos simultâneos se recusavam mutuamente e sobrava quarto vazio. Por isso cada reserva pega antes um lock transacional por acomodação. Um teste dispara 12 pedidos ao mesmo tempo para 4 unidades e exige exatamente 4 reservas.

Veja [`reservations.ts`](src/lib/reservations.ts) e [`0001_no_overlap.sql`](drizzle/0001_no_overlap.sql).

### A recepção não depende do botão certo

A tela mostra só as ações possíveis, mas quem decide é o banco: cada ação leva suas condições no próprio `UPDATE`. Não há check-in sem pagamento, antes da data ou em uma unidade que o hóspede anterior ainda ocupa.

Veja [`reception.ts`](src/lib/reception.ts).

### Chat sem serviço externo

- As mensagens ficam no Postgres. A tela aberta busca novidades a cada 4 segundos, mais devagar quando a conversa está fora da vista, e para com a aba escondida.
- Quem ainda não reservou é reconhecido por um cookie `HttpOnly`, válido por 30 dias. O banco guarda só o hash.
- Cada conversa aceita 8 mensagens do hóspede por minuto, e o site inteiro, 20 conversas novas por minuto.

Consultar em intervalos funciona em qualquer hospedagem, inclusive sem servidor fixo. O custo é a resposta levar alguns segundos para aparecer.

Veja [`chat.ts`](src/lib/chat.ts) e [`use-thread.ts`](src/components/chat/use-thread.ts).

### Acesso da equipe

- A senha é guardada com `scrypt`, e o banco só conhece o hash do token de sessão.
- O cookie é `HttpOnly`, vale por 12 horas e só é enviado dentro de `/recepcao`.
- Cinco erros pausam o acesso por 15 minutos, mesmo com tentativas simultâneas.
- Toda página e toda ação confere a sessão antes de tocar nos dados.

Veja [`staff.ts`](src/lib/staff.ts) e [`staff-session.ts`](src/lib/staff-session.ts).

### Preço, pagamento e datas

- **O preço é calculado no servidor.** O formulário envia datas e acomodação, nunca valores.
- **O pagamento não pede dados de cartão.** Um pagamento recusado não ocupa a unidade; um pendente a segura.
- **Datas são datas, não instantes.** A estadia circula como `AAAA-MM-DD`, e "hoje" é sempre o dia no resort.

### Interface sem biblioteca de componentes

Campos, calendário, abas e animações foram feitos para o projeto. Funcionam pelo teclado, se adaptam a telas a partir de 320 px e respeitam quem prefere menos movimento.

### O site não cai com o banco

Textos, cardápio e tarifas ficam em [`src/content`](src/content). Sem banco, as páginas continuam no ar e a busca explica o que houve.

---

## Estrutura

```text
src
├── app                  Rotas e Server Actions
│   ├── conversa         Chat de quem está no site
│   ├── reservar         Etapas da reserva
│   ├── reserva          Página da reserva do hóspede
│   └── recepcao         Login e painel da equipe
├── components
│   ├── ui               Base comum: campos, calendário, selos, botões
│   ├── chat             Conversa, usada pelos dois lados
│   ├── site             Páginas públicas
│   ├── gastronomia      Cardápio e carta de drinks
│   ├── hospede          Reserva e área do hóspede
│   └── recepcao         Painel da equipe
├── content              Textos, acomodações, cardápio e fotos
├── db                   Schema, preparação do banco e exemplos
├── lib                  Regras: datas, preços, reservas, chat, recepção e acesso
└── test                 Testes de regras e de banco
```

---

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Banco, back e front juntos |
| `npm run dev:site` | Só o Next.js, sem mexer no banco |
| `npm run build` e `npm start` | Versão de produção |
| `npm run lint` e `npm run typecheck` | Análise estática |
| `npm test` | Testes de datas, preços e cardápio |
| `npm run test:db` | Testes de reserva, concorrência, chat, recepção e acesso (exige o banco) |
| `npm run db:setup` | Migrações, unidades e acesso da recepção |
| `npm run db:demo` | Reservas e conversas de exemplo |
| `npm run db:generate` | Gera uma migração a partir do schema |

---

## Publicar

Funciona na Vercel ou em qualquer servidor Node.

1. Crie um Postgres que aceite a extensão `btree_gist`.
2. Defina `DATABASE_URL` com o endereço dele.
3. Defina `RECEPCAO_EMAIL` e `RECEPCAO_SENHA` com **valores novos**. Os do `.env.example` são públicos.
4. Rode `npm run db:setup` uma vez, apontando para esse banco.

---

## Limites conhecidos

- Não há cobrança real nem envio de e-mails.
- Cardápio, valores e avaliações dos pratos são ilustrativos.
- A recepção ainda não cria reservas nem troca o hóspede de unidade.
- Quem ainda não reservou só vê a resposta do chat no mesmo navegador.
- O chat não envia fotos nem avisa fora do site.
- A reserva e a busca pelo código não têm limite de tentativas.
