# Diário PGD

Aplicativo Windows para preparar descrições de atividades. Nesta primeira etapa os dados são fictícios e a prévia existe apenas em memória.

## Primeira execução

Após instalar as [ferramentas de desenvolvimento](GUIA.md#2-prepare-o-windows), abra um novo PowerShell na raiz do repositório.

```powershell
Set-Location desktop
npm.cmd ci
npm.cmd run tauri dev
```

O primeiro comando entra na pasta da aplicação. O segundo instala as versões registradas no package-lock.json e só é necessário na preparação ou quando as dependências mudarem. O último inicia o Vite e compila o programa Rust com Cargo. Aguarde a janela nativa. Use Ctrl+C no terminal para encerrar.

## Experimento

1. Altere a descrição e clique em **Gerar prévia**. Confira se o chamado 0012 aparece abaixo do texto.
2. Apague a descrição e clique novamente. A mensagem de validação vem do Rust.
3. Acompanhe o trajeto da chamada nos três arquivos abaixo.

| Arquivo | O que observar |
|---|---|
| [App.tsx](desktop/src/App.tsx) | O React chama invoke com a chave item. |
| [lib.rs do desktop](desktop/src-tauri/src/lib.rs) | O comando Tauri recebe uma Atividade e encaminha o valor por referência. |
| [lib.rs da biblioteca](laboratorio/src/lib.rs) | preparar valida o texto e devolve Ok ou Err. |

## Testes e compilação

A partir da raiz do repositório, execute as linhas abaixo. As duas primeiras funcionam sem abrir a janela. A última gera o executável de depuração sem instalador.

```powershell
cargo test --manifest-path laboratorio/Cargo.toml
cargo run --manifest-path laboratorio/Cargo.toml --example previa
Set-Location desktop
npm.cmd run tauri build -- --debug --no-bundle
```

O arquivo desktop/src-tauri/tauri.conf.json configura o título da janela e a comunicação com o Vite. O WebView2 exibe a interface. As ferramentas C++ fornecem o vinculador e o SDK para produzir o executável no Windows.

[Guia de Rust e Tauri](GUIA.md)

## Próximas etapas

Persistência local em SQLite e revisão das entregas mensais. Na etapa de alimentação do diário, avaliar com o Dot a importação retroativa de dezembro de 2026 com revisão e prevenção de duplicatas. Manter registros de trabalho, comprovantes e credenciais fora do Git.
