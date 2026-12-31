ALTER TABLE atividades ADD COLUMN sistema TEXT NOT NULL DEFAULT '';
ALTER TABLE atividades ADD COLUMN resumo TEXT NOT NULL DEFAULT '';
ALTER TABLE atividades ADD COLUMN principal TEXT NOT NULL DEFAULT '';
ALTER TABLE atividades ADD COLUMN lancado INTEGER NOT NULL DEFAULT 0 CHECK(lancado IN (0,1));
UPDATE atividades SET sistema=entrega, resumo=substr(descricao,1,100), entrega='A classificar';
PRAGMA user_version=1;
