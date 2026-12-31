export type Ref = Record<string, string>;
export type Item = {
  id: number | null;
  data: string;
  entrega: string;
  descricao: string;
  referencias: Ref[];
  impedimento: string;
};

export function referencia(r: Ref) {
  const [tipo, valor] = Object.entries(r)[0];
  return tipo === "GitLab"
    ? valor
    : (tipo === "Processo" ? "Processo SEI " : "Chamado ") + valor;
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
      .map((i) => [i.descricao, ...i.referencias.map(referencia)].join("\n"))
      .join("\n\n"),
    ocorrencias: itens
      .map((i) => i.impedimento)
      .filter(Boolean)
      .join("\n"),
  }));
}
