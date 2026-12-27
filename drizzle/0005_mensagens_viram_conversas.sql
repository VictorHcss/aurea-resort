-- Cada mensagem da página de contato vira uma conversa, com o mesmo id.
INSERT INTO "conversations" ("id", "name", "email", "subject", "awaiting_reply", "created_at", "last_message_at")
SELECT "id", "name", "email", "subject", "answered_at" IS NULL, "created_at", "created_at" FROM "messages";
--> statement-breakpoint
INSERT INTO "chat_messages" ("conversation_id", "author", "body", "created_at")
SELECT "id", 'guest'::"chat_author", "body", "created_at" FROM "messages" ORDER BY "created_at";
--> statement-breakpoint
DROP TABLE "messages" CASCADE;
