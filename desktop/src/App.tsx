import Lancamento from "./Lancamento";
import { pti, sugerir, duplicada, formatar, externo } from "./sgd";
import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  BookOpen,
  Menu,
  ClipboardCheck,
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
import logo from "./ufac/estruturas/aplicacao/ufac-logo-branca.svg";
import simbolo from "./ufac/estruturas/aplicacao/ufac-simbolo.svg";
import { initLayout } from "./ufac/estruturas/aplicacao/aplicacao.js";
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
    resumo: "",
    sistema: "",
    principal: "",
    lancado: false,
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
        <button
          className="ufac-btn ufac-btn--ghost ufac-btn--sm"
          onClick={copiar}
        >
          <Copy />
          {aviso || "Copiar"}
        </button>
      </div>
      <textarea
        className="ufac-input"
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
  const [aba, tab] = useState("lista");
  const relatorio = aba === "relatorio";
  const [sistema, filtrarSistema] = useState("");
  const [entrega, filtrarEntrega] = useState("");
  const [situacao, filtrarSituacao] = useState("");
  function limpar() {
    filtrarSistema("");
    filtrarEntrega("");
    filtrarSituacao("");
    buscar("");
  }
  async function marcar(i: Item) {
    if (travado.current) return;
    travado.current = true;
    aguarde(true);
    status("");
    try {
      await invoke("marcar", { id: i.id, lancado: !i.lancado });
      setLista((atual) =>
        atual.map((r) => (r.id === i.id ? { ...r, lancado: !i.lancado } : r)),
      );
    } catch (e) {
      status(String(e));
    } finally {
      aguarde(false);
      travado.current = false;
    }
  }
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
    if (item) {
      if (
        p.referencias &&
        item.referencias.some((r) => formatar(r) === item.principal) &&
        !p.referencias.some((r) => formatar(r) === item.principal)
      )
        p.principal = "";
      editar({ ...item, ...p });
    }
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
        if (aba !== "sgd") {
          limpar();
          tab("lista");
        }
      } else await invoke("excluir", { id: item.id });
      fechar();

      await carregar().catch((e) => {
        pronto(false);
        throw e;
      });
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
    limpar();
    status("");
  }
  const doMes = lista.filter((i) => i.data.startsWith(mes));
  const visiveis = doMes.filter(
    (i) =>
      (!entrega || i.entrega === entrega) &&
      (!sistema || i.sistema === sistema) &&
      (!situacao || i.lancado === (situacao === "feito")) &&
      [
        i.sistema,
        i.resumo,
        i.principal,
        i.entrega,
        i.descricao,
        i.impedimento,
        ...i.referencias.map(referencia),
      ]
        .join(" ")
        .toLowerCase()
        .includes(busca.trim().toLowerCase()),
  );
  const grupos = agrupar(doMes, mes);
  const nomes = Array.from(new Set(lista.map((i) => i.sistema))).sort();
  const layout = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = layout.current;
    if (root && !root.dataset.initialized) {
      initLayout(root);
      root.dataset.initialized = "true";
    }
  }, []);
  const feitos = doMes.filter((i) => i.lancado).length;
  const qtdProvas = item?.referencias.length ?? 0;
  useEffect(() => {
    if (qtdProvas && item?.referencias[qtdProvas - 1]?.Chamado === "") {
      modal.current
        ?.querySelector<HTMLInputElement>(".prova:last-child input")
        ?.focus();
    }
  }, [qtdProvas]);
  const repetido = item ? duplicada(item, lista) : null;
  return (
    <>
      <div ref={layout} className="ufac-layout">
        <aside className="ufac-sidebar" id="menu">
          <div className="ufac-sidebar__brand">
            <img className="ufac-sidebar__logo" src={logo} alt="UFAC" />
            <img className="ufac-sidebar__symbol" src={simbolo} alt="UFAC" />
            <button
              className="ufac-sidebar__collapse"
              aria-label="Recolher menu"
            />
          </div>
          <div className="ufac-sidebar__system">
            Diário PGD<small>Programa de Gestão e Desempenho</small>
          </div>
          <nav className="ufac-sidebar__nav" aria-label="Navegação principal">
            {(
              [
                ["lista", "Atividades", BookOpen],
                ["sgd", "Lançamento SGD", ClipboardCheck],
                ["relatorio", "Relatório", FileText],
              ] as const
            ).map(([id, titulo, Icon]) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={aba === id ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  tab(id);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon className="ufac-icon" />
                <span>{titulo}</span>
              </a>
            ))}
          </nav>
          <nav
            className="ufac-sidebar__nav ufac-sidebar__nav--footer"
            aria-label="Dados locais"
          >
            <button
              disabled={!carregado || ocupado}
              onClick={() => executar("backup")}
            >
              <DatabaseBackup className="ufac-icon" />
              <span>Backup</span>
            </button>
          </nav>
        </aside>
        <div className="ufac-page">
          <header className="ufac-header ufac-header--brand ufac-header--mobile">
            <button
              className="ufac-sidebar__toggle"
              aria-label="Abrir menu"
              aria-controls="menu"
              aria-expanded="false"
            >
              <Menu />
            </button>
            <strong>Diário PGD</strong>
          </header>
          <main className="ufac-main">
            <div className="ufac-page-heading">
              <h1>
                {relatorio
                  ? "Relatório para o SGD"
                  : aba === "sgd"
                    ? "Lançamento no SGD"
                    : "Atividades do mês"}
              </h1>
              <div className="ufac-page-heading__actions">
                {" "}
                <div className="mes">
                  <button
                    className="ufac-btn ufac-btn--ghost ufac-btn--icon"
                    aria-label="Mês anterior"
                    onClick={() => navegar(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  <span>
                    {new Date(mes + "-01T12:00:00").toLocaleDateString(
                      "pt-BR",
                      {
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </span>
                  <button
                    className="ufac-btn ufac-btn--ghost ufac-btn--icon"
                    aria-label="Próximo mês"
                    onClick={() => navegar(1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <button
                  className="ufac-btn ufac-btn--primary"
                  disabled={!carregado || ocupado}
                  onClick={() => abrir(vazio(mes))}
                >
                  <Plus />
                  Nova atividade
                </button>
              </div>
            </div>
            {!item && estado && <p role="status">{estado}</p>}
            {aba === "lista" && carregado && (
              <div className="ufac-metrics">
                <div className="ufac-metric ufac-metric--brand">
                  <span className="ufac-metric__label">Atividades no mês</span>
                  <span className="ufac-metric__value">{doMes.length}</span>
                </div>
                <div className="ufac-metric ufac-metric--tint">
                  <span className="ufac-metric__label">Lançadas no SGD</span>
                  <span className="ufac-metric__value">{feitos}</span>
                </div>
                <div className="ufac-metric">
                  <span className="ufac-metric__label">
                    Pendentes de lançamento
                  </span>
                  <span className="ufac-metric__value">
                    {doMes.length - feitos}
                  </span>
                </div>
              </div>
            )}
            {!relatorio && (
              <div className="busca">
                <Search />
                <input
                  className="ufac-input"
                  aria-label="Pesquisar"
                  placeholder="Buscar atividade ou comprovante"
                  value={busca}
                  onChange={(e) => buscar(e.target.value)}
                />
              </div>
            )}
            {!relatorio && (
              <div className="filtros">
                <select
                  className="ufac-input"
                  aria-label="Sistema"
                  value={sistema}
                  onChange={(e) => filtrarSistema(e.target.value)}
                >
                  <option value="">Todos os sistemas</option>
                  {nomes.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <select
                  className="ufac-input"
                  aria-label="Entrega"
                  value={entrega}
                  onChange={(e) => filtrarEntrega(e.target.value)}
                >
                  <option value="">Todas as entregas</option>
                  {[...new Set([...pti, ...doMes.map((i) => i.entrega)])].map(
                    (n) => (
                      <option key={n}>{n}</option>
                    ),
                  )}
                </select>
                <select
                  className="ufac-input"
                  aria-label="Situação"
                  value={situacao}
                  onChange={(e) => filtrarSituacao(e.target.value)}
                >
                  <option value="">Todos os registros</option>
                  <option value="pendente">Pendentes</option>
                  <option value="feito">Lançados</option>
                </select>
                <button
                  className="ufac-btn ufac-btn--secondary"
                  onClick={limpar}
                >
                  Limpar
                </button>
              </div>
            )}
            {!carregado ? (
              <p>
                {estado
                  ? "Não foi possível ler os registros. Reabra o aplicativo."
                  : "Carregando…"}
              </p>
            ) : doMes.length === 0 ? (
              <section className="ufac-panel vazio">
                <CalendarDays />
                <h2>Nenhuma atividade neste mês</h2>
                <p>
                  Use o nome da entrega do seu plano para reunir as atividades
                  no relatório.
                </p>
                <button
                  className="ufac-btn ufac-btn--ghost ufac-btn--sm"
                  onClick={() => abrir(vazio(mes))}
                >
                  <Plus />
                  Registrar primeira atividade
                </button>
              </section>
            ) : aba === "sgd" ? (
              <Lancamento
                key={mes}
                itens={visiveis}
                total={doMes.length}
                feitos={doMes.filter((i) => i.lancado).length}
                abrir={abrir}
                marcar={marcar}
                ocupado={ocupado}
              />
            ) : relatorio ? (
              <>
                <p className="nota">
                  Revise e copie cada campo para o SGD. Ajustes aqui são
                  temporários. Preencha resultado e quantidade no SGD.
                </p>
                {grupos.map((g) => (
                  <section
                    className="ufac-panel relatorio"
                    key={JSON.stringify([mes, g])}
                  >
                    <h2>
                      <FileText />
                      {g.entrega}
                    </h2>
                    <Campo
                      nome="Descrição da entrega realizada"
                      texto={g.texto}
                    />
                    {g.ocorrencias && (
                      <Campo nome="Impedimentos" texto={g.ocorrencias} />
                    )}
                  </section>
                ))}
              </>
            ) : visiveis.length === 0 ? (
              <p>
                Nenhum registro encontrado.{" "}
                <button
                  className="ufac-btn ufac-btn--secondary"
                  onClick={() => buscar("")}
                >
                  Limpar busca
                </button>
              </p>
            ) : (
              visiveis.map((i) => (
                <section key={i.id} className="ufac-panel registro">
                  <time className="ufac-num">
                    {i.data.slice(8)}/{i.data.slice(5, 7)}
                  </time>
                  <div className="conteudo">
                    <div className="metadados">
                      <span
                        className={
                          "ufac-badge ufac-badge--" +
                          (i.lancado ? "success" : "warning")
                        }
                      >
                        {i.lancado ? "Lançado" : "Pendente"}
                      </span>
                      <small>{i.entrega}</small>
                    </div>
                    <h2>{i.resumo}</h2>
                    <div>{i.descricao}</div>
                    {i.impedimento && <p>Impedimento · {i.impedimento}</p>}
                    {i.referencias.length > 0 && (
                      <details>
                        <summary>
                          {i.referencias.length}{" "}
                          {i.referencias.length === 1
                            ? "comprovante"
                            : "comprovantes"}
                        </summary>
                        {i.referencias.map((r, j) => (
                          <span className="ref" key={j}>
                            <Paperclip />
                            {referencia(r)}
                          </span>
                        ))}
                      </details>
                    )}
                  </div>
                  <button
                    className="ufac-btn ufac-btn--ghost ufac-btn--icon"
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
        </div>
      </div>
      <dialog
        className={
          apagar ? "ufac-modal ufac-modal--sm" : "ufac-modal ufac-modal--lg"
        }
        aria-labelledby="form-title"
        ref={modal}
        onCancel={(e) => {
          e.preventDefault();
          if (!ocupado) fechar();
        }}
      >
        {item && (
          <form
            className="editor"
            onSubmit={(e) => {
              e.preventDefault();
              executar(apagar ? "excluir" : "salvar");
            }}
          >
            <div className="linha">
              <h2 id="form-title">
                {apagar
                  ? "Excluir atividade?"
                  : item.id
                    ? "Editar atividade"
                    : "Nova atividade"}
              </h2>
              <button
                className="ufac-btn ufac-btn--ghost ufac-btn--icon"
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
                  <label className="ufac-field">
                    Data
                    <input
                      className="ufac-input"
                      type="date"
                      required
                      value={item.data}
                      onChange={(e) => mudar({ data: e.target.value })}
                    />
                  </label>
                  <label className="ufac-field">
                    Sistema
                    <input
                      className="ufac-input"
                      required
                      list="sistemas"
                      value={item.sistema}
                      onChange={(e) => mudar({ sistema: e.target.value })}
                    />
                  </label>
                </div>
                <datalist id="sistemas">
                  {nomes.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
                <label className="ufac-field">
                  Resumo
                  <input
                    className="ufac-input"
                    required
                    value={item.resumo}
                    onChange={(e) => mudar({ resumo: e.target.value })}
                  />
                </label>
                <label className="ufac-field">
                  Entrega do PTI
                  <select
                    className="ufac-input"
                    required
                    value={item.entrega === "A classificar" ? "" : item.entrega}
                    onChange={(e) => mudar({ entrega: e.target.value })}
                  >
                    <option value="">Selecione a entrega</option>
                    {pti.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                {(item.resumo || item.descricao) &&
                  item.entrega !==
                    sugerir(item.resumo + " " + item.descricao) && (
                    <button
                      className="ufac-btn ufac-btn--ghost ufac-btn--sm"
                      type="button"
                      onClick={() =>
                        mudar({
                          entrega: sugerir(item.resumo + " " + item.descricao),
                        })
                      }
                    >
                      Usar sugestão ·{" "}
                      {
                        sugerir(item.resumo + " " + item.descricao).split(
                          " ",
                        )[0]
                      }
                    </button>
                  )}
                <label className="ufac-field">
                  O que você fez?
                  <textarea
                    className="ufac-input"
                    required
                    rows={3}
                    placeholder="Descreva a ação e o resultado."
                    value={item.descricao}
                    onChange={(e) => mudar({ descricao: e.target.value })}
                  />
                </label>
                <div className="linha">
                  <b>Comprovantes ({item.referencias.length})</b>
                  <button
                    className="ufac-btn ufac-btn--ghost ufac-btn--sm"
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
                <div className="comprovantes">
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
                          className="ufac-input"
                          aria-label="Tipo de comprovante"
                          value={tipo}
                          onChange={(e) => atualizar(e.target.value, valor)}
                        >
                          <option>Chamado</option>
                          <option value="Processo">Processo SEI</option>
                          <option>GitLab</option>
                        </select>
                        <input
                          className="ufac-input"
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
                          className="ufac-btn ufac-btn--ghost ufac-btn--icon"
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
                </div>
                <label className="ufac-field">
                  Referência externa principal
                  <input
                    className="ufac-input"
                    list="provas"
                    value={item.principal}
                    placeholder={externo(item) || "Link, GLPI# ou processo SEI"}
                    onChange={(e) => mudar({ principal: e.target.value })}
                  />
                </label>
                <datalist id="provas">
                  {item.referencias.map((r, j) => (
                    <option key={j} value={formatar(r)} />
                  ))}
                </datalist>
                {item.referencias.length > 1 && (
                  <select
                    className="ufac-input"
                    aria-label="Escolher comprovante principal"
                    value=""
                    onChange={(e) => mudar({ principal: e.target.value })}
                  >
                    <option value="">Escolher entre os comprovantes</option>
                    {item.referencias.map((r, j) => (
                      <option key={j}>{formatar(r)}</option>
                    ))}
                  </select>
                )}
                {repetido && (
                  <p className="nota">
                    Possível duplicata por descrição ou comprovante
                    compartilhado com {repetido.resumo} ({repetido.data}).
                    Confira antes de salvar.
                  </p>
                )}
                <label className="ufac-field">
                  Impedimentos (opcional)
                  <textarea
                    className="ufac-input"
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
                  className="ufac-btn ufac-btn--ghost perigo"
                  disabled={ocupado}
                  onClick={() => confirmar(true)}
                >
                  <Trash2 />
                  Excluir
                </button>
              )}
              <button
                className="ufac-btn ufac-btn--secondary"
                type="button"
                disabled={ocupado}
                onClick={() => (apagar ? confirmar(false) : fechar())}
              >
                Cancelar
              </button>
              <button
                className={
                  apagar
                    ? "ufac-btn ufac-btn--destructive"
                    : "ufac-btn ufac-btn--primary"
                }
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
