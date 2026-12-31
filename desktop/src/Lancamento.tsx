import { useState, useRef } from "react";
import { Copy, Pencil, ChevronLeft, ChevronRight } from "lucide-react";
import { descricao, externo, formatar } from "./sgd";
import type { Item } from "./relatorio";

function Linha({ nome, valor }: { nome: string; valor: string }) {
  const [rotulo, set] = useState("Copiar");
  const campo = useRef<HTMLDivElement>(null);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor);
      set("Copiado");
    } catch {
      if (campo.current)
        window.getSelection()?.selectAllChildren(campo.current);
      set("Ctrl+C");
    }
    setTimeout(() => set("Copiar"), 1800);
  }
  return (
    <div className="copiavel">
      <div>
        <small>{nome}</small>
        <div ref={campo}>{valor || "Sem referência cadastrada"}</div>
      </div>
      {valor && (
        <button
          className="ufac-btn ufac-btn--ghost ufac-btn--sm"
          onClick={copiar}
          aria-label={"Copiar " + nome}
        >
          <Copy />
          {rotulo}
        </button>
      )}
    </div>
  );
}

export default function Lancamento({
  itens,
  total,
  feitos,
  abrir,
  marcar,
  ocupado,
}: {
  itens: Item[];
  total: number;
  feitos: number;
  abrir: (i: Item) => void;
  marcar: (i: Item) => void;
  ocupado: boolean;
}) {
  const [id, set] = useState<number | null>(null);
  const lista = [...itens].reverse();
  const pos = Math.max(
    0,
    lista.findIndex((i) => i.id === id),
  );
  const i = lista[pos];
  return (
    <>
      <div className="linha progresso">
        <b>
          {feitos} de {total} lançados no mês
        </b>
        <progress max={total} value={feitos} />
      </div>
      {!i ? (
        <p>Nenhuma atividade com esses filtros.</p>
      ) : (
        <>
          <div className="linha passos">
            <button
              className="ufac-btn ufac-btn--secondary"
              disabled={!pos}
              onClick={() => set(lista[pos - 1].id)}
            >
              <ChevronLeft />
              Anterior
            </button>
            <select
              className="ufac-input"
              aria-label="Escolher atividade"
              value={i.id!}
              onChange={(e) => set(Number(e.target.value))}
            >
              {lista.map((r, n) => (
                <option key={r.id} value={r.id!}>
                  {r.lancado ? "✓ " : ""}
                  {n + 1}/{lista.length} · {r.data.slice(8)}/
                  {r.data.slice(5, 7)} · {r.resumo}
                </option>
              ))}
            </select>
            <button
              className="ufac-btn ufac-btn--secondary"
              disabled={pos === lista.length - 1}
              onClick={() => set(lista[pos + 1].id)}
            >
              Próximo
              <ChevronRight />
            </button>
          </div>
          <section key={i.id} className="ufac-panel lancamento">
            <div className="linha">
              <h2>{i.sistema}</h2>
              <button
                className="ufac-btn ufac-btn--secondary"
                disabled={ocupado}
                onClick={() => abrir(i)}
              >
                <Pencil />
                Editar
              </button>
            </div>
            <Linha nome="Item do PTI" valor={i.entrega} />
            <Linha nome="Data" valor={i.data.split("-").reverse().join("/")} />
            <Linha nome="Resumo" valor={i.resumo} />
            <Linha nome="O que foi feito" valor={descricao(i)} />
            <Linha nome="Referência externa" valor={externo(i)} />
            {i.impedimento && (
              <Linha nome="Impedimento" valor={i.impedimento} />
            )}
            {!!i.referencias.length && (
              <details>
                <summary>
                  Todos os comprovantes ({i.referencias.length})
                </summary>
                {i.referencias.map((r, j) => (
                  <Linha
                    key={j}
                    nome={"Comprovante " + (j + 1)}
                    valor={formatar(r)}
                  />
                ))}
              </details>
            )}
            <p className="nota">
              Confira quantidade e resultado no SGD antes de salvar. As horas
              são opcionais. Esta marcação é apenas local.
            </p>
            <label className="marcado">
              <input
                type="checkbox"
                disabled={ocupado}
                checked={i.lancado}
                onChange={() => marcar(i)}
              />
              Já registrei no SGD
            </label>
          </section>
        </>
      )}
    </>
  );
}
