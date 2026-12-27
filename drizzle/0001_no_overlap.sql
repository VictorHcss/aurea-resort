-- Impede, no próprio banco, que a mesma unidade seja vendida duas vezes.
-- daterange é [entrada, saída): sair e entrar no mesmo dia é permitido.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_no_overlap"
  EXCLUDE USING gist (
    "room_id" WITH =,
    daterange("check_in", "check_out") WITH &&
  ) WHERE ("status" = 'confirmed');
