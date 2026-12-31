import test from "node:test";
import assert from "node:assert/strict";
import { agrupar } from "./src/relatorio.ts";

test("separa meses e entregas e ordena as atividades com suas referências", () => {
  const base = {
    resumo: "",
    principal: "",
    id: 1,
    data: "2026-12-30",
    entrega: "Portal",
    descricao: "Validei",
    referencias: [{ Chamado: "0012" }],
    impedimento: "",
  };
  const lista = [
    { ...base, data: "2027-01-01", descricao: "Outro mês" },
    base,
    {
      ...base,
      entrega: "portal",
      data: "2026-12-02",
      descricao: "Investiguei",
      referencias: [
        { Processo: "123" },
        { GitLab: "https://gitlab.example.org/p" },
      ],
      impedimento: "Aguardando acesso",
    },
    { ...base, entrega: "Reuniões", referencias: [], descricao: "Reunião" },
  ];
  const grupos = agrupar(lista, "2026-12");
  assert.equal(grupos.length, 2);
  assert.equal(grupos[0].texto, "Investiguei\n123\n\nValidei\nGLPI#0012");
  assert.equal(grupos[0].ocorrencias, "Aguardando acesso");
  assert.equal(grupos[1].texto, "Reunião");
  assert.deepEqual(agrupar(lista, "2026-11"), []);
});

import { sugerir, duplicada, formatar, externo, pti } from "./src/sgd.ts";
test("formato do SGD e sugestão de entrega", () => {
  assert.equal(formatar({ Chamado: "GLPI#123" }), "GLPI#123");
  assert.equal(
    formatar({ Chamado: "https://glpi.example.org/?id=12" }),
    "GLPI#12",
  );
  assert.equal(sugerir("Corrigi o filtro"), pti[2]);
  assert.equal(sugerir("Atendimento ao usuário"), pti[1]);
  assert.equal(sugerir("Implementei filtro"), pti[0]);
});
test("seleção da referência e duplicidade no mês", () => {
  const i = {
    id: 1,
    data: "2026-12-02",
    resumo: "Portal",
    descricao: "Ajuste",
    referencias: [{ Chamado: "123" }, { GitLab: "https://git.example.org/p" }],
    principal: "https://git.example.org/p",
    entrega: pti[0],
    impedimento: "",
  };
  assert.equal(externo(i), i.principal);
  assert.equal(duplicada({ ...i, id: 2, descricao: "Outra" }, [i]), i);
  assert.equal(duplicada({ ...i, id: 2, data: "2027-01-01" }, [i]), undefined);
  assert.equal(duplicada(i, [i]), undefined);
  assert.equal(
    agrupar([i], "2026-12")[0].texto,
    "Portal\nAjuste\nGLPI#123\nhttps://git.example.org/p",
  );
});
