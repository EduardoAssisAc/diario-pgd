import test from "node:test";
import assert from "node:assert/strict";
import { agrupar } from "./src/relatorio.ts";

test("separa meses e entregas e ordena as atividades com suas referências", () => {
  const base = {id:1, data:"2026-12-30", entrega:"Portal", descricao:"Validei", referencias:[{Chamado:"0012"}], impedimento:""};
  const lista = [
    {...base, data:"2027-01-01", descricao:"Outro mês"},
    base,
    {...base, entrega:"portal", data:"2026-12-02", descricao:"Investiguei", referencias:[{Processo:"123"}, {GitLab:"https://gitlab.example.org/p"}], impedimento:"Aguardando acesso"},
    {...base, entrega:"Reuniões", referencias:[], descricao:"Reunião"},
  ];
  const grupos=agrupar(lista,"2026-12");
  assert.equal(grupos.length,2);
  assert.equal(grupos[0].texto,"Investiguei\nProcesso SEI 123\nhttps://gitlab.example.org/p\n\nValidei\nChamado 0012");
  assert.equal(grupos[0].ocorrencias,"Aguardando acesso");
  assert.equal(grupos[1].texto,"Reunião");
  assert.deepEqual(agrupar(lista,"2026-11"),[]);
});
