import type { Item, Ref } from "./relatorio";

export const pti = [
  "Desenvolvimento de novas soluções digitais ou aprimoramento das existentes",
  "Suporte ao usuários que utilizam os sistemas desenvolvidos e mantidos pelo NTI",
  "Manutenção corretiva aos sistemas mantidos pelo NTI",
];
export function sugerir(texto: string) {
  if (/corrigi|correç|restabele|defeito|falha|erro\b|bug\b/i.test(texto))
    return pti[2];
  if (/atendi|orienta|suporte|triagem|chamado|consulta de dados/i.test(texto))
    return pti[1];
  return pti[0];
}
export function formatar(r: Ref) {
  const [tipo, v] = Object.entries(r)[0],
    valor = v.trim();
  if (tipo !== "Chamado") return valor;
  const id =
    valor.match(/^(?:(?:glpi|chamado)\s*)?#?\s*(\d+)$/i)?.[1] ??
    valor.match(/[?&]id=(\d+)/)?.[1];
  return id ? "GLPI#" + id : valor;
}
export function externo(i: Item) {
  return i.principal.trim() || i.referencias.map(formatar).find(Boolean) || "";
}
export function descricao(i: Item) {
  const texto = i.descricao.trim();
  const codigos = i.referencias
    .filter((r) => !("GitLab" in r))
    .map(formatar)
    .filter((v) => v && !texto.includes(v));
  return [texto, ...new Set(codigos)].join("\n");
}
export function duplicada(i: Item, lista: Item[]) {
  const limpar = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
  const refs = new Set(i.referencias.map(formatar).filter(Boolean));
  return lista.find(
    (j) =>
      j.id !== i.id &&
      j.data.slice(0, 7) === i.data.slice(0, 7) &&
      ((limpar(i.descricao) && limpar(i.descricao) === limpar(j.descricao)) ||
        j.referencias.some((r) => refs.has(formatar(r)))),
  );
}
