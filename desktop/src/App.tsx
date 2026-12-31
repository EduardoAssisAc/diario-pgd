import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  BookOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  Copy,
  Trash2,
  X,
  DatabaseBackup,
  Pencil,
  Paperclip,
  FileText,
  CalendarDays,
} from "lucide-react";
import { agrupar, referencia, type Item } from "./relatorio";
import "./App.css";

function hoje() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function vazio(mes: string): Item {
  return {
    id: null,
    data: hoje().startsWith(mes) ? hoje() : mes + "-01",
    entrega: "",
    descricao: "",
    impedimento: "",
    referencias: [],
  };
}
function Campo({ nome, texto }: { nome: string; texto: string }) {
  const [valor, set] = useState(texto);
  const [aviso, msg] = useState("");
  const caixa = useRef<HTMLTextAreaElement>(null);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(valor);
      msg("Copiado");
    } catch {
      caixa.current?.select();
      msg("Pressione Ctrl+C");
    }
    setTimeout(() => msg(""), 2300);
  }
  return (
    <div className="campo">
      <div className="linha">
        <b>{nome}</b>
        <button className="link" onClick={copiar}>
          <Copy />
          {aviso || "Copiar"}
        </button>
      </div>
      <textarea
        aria-label={nome}
        ref={caixa}
        rows={Math.min(14, 2 + valor.split("\n").length)}
        value={valor}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}

export default function App() {
  const [lista, setLista] = useState<Item[]>([]);
  const [mes, setMes] = useState(hoje().slice(0, 7));
  const [relatorio, tab] = useState(false);
  const [busca, buscar] = useState("");
  const [item, editar] = useState<Item | null>(null);
  const [apagar, confirmar] = useState(false);
  const [estado, status] = useState("");
  const [ocupado, aguarde] = useState(false);
  const [carregado, pronto] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const travado = useRef(false);
  async function carregar() {
    const dados = await invoke<Item[]>("listar");
    setLista(dados);
    pronto(true);
  }
  useEffect(() => {
    carregar().catch((e) => status(String(e)));
  }, []);
  function fechar() {
    modal.current?.close();
    editar(null);
    confirmar(false);
    status("");
  }
  function abrir(i: Item) {
    status("");
    editar(i);
    confirmar(false);
    modal.current?.showModal();
  }
  function mudar(p: Partial<Item>) {
    if (item) editar({ ...item, ...p });
  }
  async function executar(acao: "salvar" | "excluir" | "backup") {
    if (travado.current) return;
    travado.current = true;
    aguarde(true);
    status("");
    try {
      if (acao === "backup") {
        const nome = await invoke<string>("backup");
        status("Cópia salva em " + nome);
        return;
      }
      if (!item) return;
      if (acao === "salvar") {
        await invoke("salvar", {
          registro: {
            ...item,
            referencias: item.referencias.map((r) => {
              const [k, v] = Object.entries(r)[0];
              return { [k]: v.trim() };
            }),
          },
        });
        setMes(item.data.slice(0, 7));
        buscar("");
        tab(false);
      } else await invoke("excluir", { id: item.id });
      fechar();
      pronto(false);
      await carregar();
      status(acao === "salvar" ? "Atividade salva." : "Atividade excluída.");
    } catch (e) {
      status(String(e));
    } finally {
      travado.current = false;
      aguarde(false);
    }
  }
  function navegar(n: number) {
    const d = new Date(mes + "-01T12:00:00");
    d.setMonth(d.getMonth() + n);
    setMes(
      String(d.getFullYear()) + "-" + String(d.getMonth() + 1).padStart(2, "0"),
    );
    buscar("");
    status("");
  }
  const doMes = lista.filter((i) => i.data.startsWith(mes));
  const visiveis = doMes.filter((i) =>
    [i.entrega, i.descricao, i.impedimento, ...i.referencias.map(referencia)]
      .join(" ")
      .toLowerCase()
      .includes(busca.trim().toLowerCase()),
  );
  const grupos = agrupar(doMes, mes);
  const nomes = Array.from(new Set(lista.map((i) => i.entrega)));
  return (
    <>
      <header>
        <div className="barra">
          <strong>
            <BookOpen /> Diário PGD
          </strong>
          <nav>
            <button aria-pressed={!relatorio} onClick={() => tab(false)}>
              Atividades
            </button>
            <button aria-pressed={relatorio} onClick={() => tab(true)}>
              Relatório
            </button>
          </nav>
          <button
            disabled={!carregado || ocupado}
            onClick={() => executar("backup")}
          >
            <DatabaseBackup />
            Backup
          </button>
        </div>
      </header>
      <main>
        <div className="linha topo">
          <div className="mes">
            <button aria-label="Mês anterior" onClick={() => navegar(-1)}>
              <ChevronLeft />
            </button>
            <span>
              {new Date(mes + "-01T12:00:00").toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button aria-label="Próximo mês" onClick={() => navegar(1)}>
              <ChevronRight />
            </button>
          </div>
          <button
            className="primario"
            disabled={!carregado || ocupado}
            onClick={() => abrir(vazio(mes))}
          >
            <Plus />
            Nova atividade
          </button>
        </div>
        {!item && estado && <p role="status">{estado}</p>}
        <div className="linha titulo">
          <div>
            <h1>{relatorio ? "Relatório para o SGD" : "Atividades do mês"}</h1>
            <p>
              {doMes.length} {doMes.length === 1 ? "registro" : "registros"} ·{" "}
              {grupos.length} {grupos.length === 1 ? "entrega" : "entregas"} do
              plano
            </p>
          </div>
          {!relatorio && (
            <div className="busca">
              <Search />
              <input
                aria-label="Pesquisar"
                placeholder="Buscar atividade ou comprovante"
                value={busca}
                onChange={(e) => buscar(e.target.value)}
              />
            </div>
          )}
        </div>
        {!carregado ? (
          <p>
            {estado
              ? "Não foi possível ler os registros. Reabra o aplicativo."
              : "Carregando…"}
          </p>
        ) : doMes.length === 0 ? (
          <section className="vazio">
            <CalendarDays />
            <h2>Nenhuma atividade neste mês</h2>
            <p>
              Use o nome da entrega do seu plano para reunir as atividades no
              relatório.
            </p>
            <button className="link" onClick={() => abrir(vazio(mes))}>
              <Plus />
              Registrar primeira atividade
            </button>
          </section>
        ) : relatorio ? (
          <>
            <p className="nota">
              Revise e copie cada campo para o SGD. Ajustes aqui são
              temporários. Preencha resultado e quantidade no SGD.
            </p>
            {grupos.map((g) => (
              <section key={JSON.stringify([mes, g])}>
                <h2>
                  <FileText />
                  {g.entrega}
                </h2>
                <Campo nome="Descrição da entrega realizada" texto={g.texto} />
                {g.ocorrencias && (
                  <Campo nome="Impedimentos" texto={g.ocorrencias} />
                )}
              </section>
            ))}
          </>
        ) : visiveis.length === 0 ? (
          <p>
            Nenhum registro encontrado.{" "}
            <button onClick={() => buscar("")}>Limpar busca</button>
          </p>
        ) : (
          visiveis.map((i) => (
            <section key={i.id} className="registro">
              <time>
                {i.data.slice(8)}/{i.data.slice(5, 7)}
              </time>
              <div className="conteudo">
                <h2>{i.entrega}</h2>
                <div>{i.descricao}</div>
                {i.impedimento && <p>Impedimento · {i.impedimento}</p>}
                {i.referencias.map((r, j) => (
                  <span className="ref" key={j}>
                    <Paperclip />
                    {referencia(r)}
                  </span>
                ))}
              </div>
              <button
                aria-label="Editar atividade"
                title="Editar atividade"
                onClick={() => abrir(i)}
              >
                <Pencil />
              </button>
            </section>
          ))
        )}
      </main>
      <dialog
        ref={modal}
        onCancel={(e) => {
          e.preventDefault();
          if (!ocupado) fechar();
        }}
      >
        {item && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executar(apagar ? "excluir" : "salvar");
            }}
          >
            <div className="linha">
              <h2>
                {apagar
                  ? "Excluir atividade?"
                  : item.id
                    ? "Editar atividade"
                    : "Nova atividade"}
              </h2>
              <button
                disabled={ocupado}
                type="button"
                aria-label="Fechar"
                onClick={fechar}
              >
                <X />
              </button>
            </div>
            {apagar ? (
              <p>
                A atividade e os comprovantes serão removidos do diário. Esta
                ação é permanente.
              </p>
            ) : (
              <>
                <div className="dupla">
                  <label>
                    Data
                    <input
                      type="date"
                      required
                      value={item.data}
                      onChange={(e) => mudar({ data: e.target.value })}
                    />
                  </label>
                  <label>
                    Entrega do plano
                    <input
                      list="entregas"
                      required
                      placeholder="Ex. Manutenção de sistemas"
                      value={item.entrega}
                      onChange={(e) => mudar({ entrega: e.target.value })}
                    />
                  </label>
                </div>
                <datalist id="entregas">
                  {nomes.map((n) => (
                    <option value={n} key={n} />
                  ))}
                </datalist>
                <label>
                  O que você fez?
                  <textarea
                    required
                    rows={3}
                    placeholder="Descreva a ação e o resultado."
                    value={item.descricao}
                    onChange={(e) => mudar({ descricao: e.target.value })}
                  />
                </label>
                <div className="linha">
                  <b>Comprovantes</b>
                  <button
                    className="link"
                    type="button"
                    onClick={() =>
                      mudar({
                        referencias: [...item.referencias, { Chamado: "" }],
                      })
                    }
                  >
                    <Plus />
                    Adicionar
                  </button>
                </div>
                {item.referencias.map((r, j) => {
                  const [tipo, valor] = Object.entries(r)[0];
                  function atualizar(k: string, v: string) {
                    mudar({
                      referencias: item!.referencias.map((a, n) =>
                        n === j ? { [k]: v } : a,
                      ),
                    });
                  }
                  return (
                    <div className="linha prova" key={j}>
                      <select
                        aria-label="Tipo de comprovante"
                        value={tipo}
                        onChange={(e) => atualizar(e.target.value, valor)}
                      >
                        <option>Chamado</option>
                        <option value="Processo">Processo SEI</option>
                        <option>GitLab</option>
                      </select>
                      <input
                        aria-label="Comprovante"
                        required
                        type={tipo === "GitLab" ? "url" : "text"}
                        placeholder={
                          tipo === "GitLab"
                            ? "https://…"
                            : "Número ou referência"
                        }
                        value={valor}
                        onChange={(e) => atualizar(tipo, e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label="Remover comprovante"
                        onClick={() =>
                          mudar({
                            referencias: item.referencias.filter(
                              (_, n) => n !== j,
                            ),
                          })
                        }
                      >
                        <X />
                      </button>
                    </div>
                  );
                })}
                <label>
                  Impedimentos (opcional)
                  <textarea
                    rows={2}
                    value={item.impedimento}
                    onChange={(e) => mudar({ impedimento: e.target.value })}
                  />
                </label>
              </>
            )}
            {estado && <p role="alert">{estado}</p>}
            <footer>
              {item.id && !apagar && (
                <button
                  type="button"
                  className="perigo"
                  disabled={ocupado}
                  onClick={() => confirmar(true)}
                >
                  <Trash2 />
                  Excluir
                </button>
              )}
              <button
                type="button"
                disabled={ocupado}
                onClick={() => (apagar ? confirmar(false) : fechar())}
              >
                Cancelar
              </button>
              <button
                className={apagar ? "excluir" : "primario"}
                disabled={ocupado}
                type="submit"
              >
                {apagar ? "Confirmar exclusão" : "Salvar atividade"}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </>
  );
}
