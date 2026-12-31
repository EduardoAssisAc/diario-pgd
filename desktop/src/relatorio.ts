export type Ref = Record<string, string>;
export type Item = {
  resumo: string;
  sistema: string;
  principal: string;
  lancado: boolean;
  id: number | null;
  data: string;
  entrega: string;
  descricao: string;
  referencias: Ref[];
  impedimento: string;
};

import { descricao, externo, formatar } from "./sgd.ts";
export function referencia(r: Ref) {
  return formatar(r);
}
export function agrupar(lista: Item[], mes: string) {
  const grupos = new Map<string, Item[]>();
  for (const i of lista
    .filter((i) => i.data.slice(0, 7) === mes)
    .sort((a, b) => a.data.localeCompare(b.data))) {
    const chave = i.entrega.trim().toLocaleLowerCase("pt-BR");
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave)!.push(i);
  }
  return Array.from(grupos.values(), (itens) => ({
    entrega: itens[0].entrega,
    texto: itens
      .map((i) =>
        [
          i.resumo,
          descricao(i),
          descricao(i).includes(externo(i)) ? "" : externo(i),
        ]
          .filter(Boolean)
          .join("\n"),
      )
      .join("\n\n"),
    ocorrencias: itens
      .map((i) => i.impedimento)
      .filter(Boolean)
      .join("\n"),
  }));
}
