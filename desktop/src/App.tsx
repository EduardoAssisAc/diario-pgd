import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

export default function App() {
  const [descricao, editar] = useState("Validei o filtro de matrículas por turma.");
  const [previa, mostrar] = useState("");
  async function testar() {
    try {
      mostrar(await invoke<string>("gerar_previa", {
        item: { data: "2026-12-18", entrega: "Manutenção", descricao,
          referencias: [{ Chamado: "0012" }] },
      }));
    } catch (erro) {
      mostrar(String(erro));
    }
  }

  return (
    <main>
      <small>ETAPA 01 · TESTE LOCAL</small>
      <h1>Diário PGD</h1>
      <p>Edite o exemplo e veja o texto preparado pelo Rust. Nada será salvo.</p>
      <label htmlFor="descricao">Atividade do chamado 0012</label>
      <textarea id="descricao" rows={3} value={descricao}
        onChange={e => { editar(e.target.value); mostrar(""); }} />
      <button onClick={testar}>Gerar prévia</button>
      <output aria-live="polite">{previa}</output>
    </main>
  );
}
