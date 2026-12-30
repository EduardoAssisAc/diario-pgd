# Como se orientar na pasta desktop

[Iniciar o aplicativo](../README.md#abra-o-aplicativo) · [Entender o código](../GUIA.md)

## Onde fazer cada alteração

| Se quiser mudar… | Abra |
|---|---|
| O formulário ou os dados fictícios do chamado | [src/App.tsx](src/App.tsx) |
| As cores e o espaçamento | [src/App.css](src/App.css) |
| O título ou o tamanho inicial da janela | [tauri.conf.json](src-tauri/tauri.conf.json) |
| Os comandos que o React pode chamar | [src-tauri/src/lib.rs](src-tauri/src/lib.rs) |
| A validação e a montagem do texto | [laboratorio/src/lib.rs](../laboratorio/src/lib.rs) |

Os dois arquivos chamados `lib.rs` têm papéis diferentes. O primeiro recebe a chamada da janela. O segundo reúne as regras que também funcionam pelo terminal.

## Se algo não funcionar

| Sintoma | O que fazer |
|---|---|
| O terminal não reconhece `cargo` | Abra um PowerShell novo e execute `cargo --version`. Se continuar, confira a [instalação](../REFERENCIA.md#2-prepare-o-windows). |
| O npm não encontra `package.json` | Execute `Get-Location`. O caminho deve terminar em `diario-pgd\desktop`. |
| O terminal não encontra o comando `tauri` | Execute `npm.cmd ci` dentro de `desktop` e depois `npm.cmd run tauri dev`. |
| Abri uma aba no navegador e o botão falhou | Use a janela Diário PGD aberta pelo Tauri. O navegador comum não fornece a conexão com o Rust. |
| A porta 1420 já está ocupada | Confira se outra cópia do aplicativo está em execução. Se estiver, encerre a sessão anterior com Ctrl+C no terminal dela. |

## Como gerar um executável para teste

Dentro de `desktop`, execute `npm.cmd run tauri build -- --debug --no-bundle`. A opção `--debug` usa a configuração de desenvolvimento e `--no-bundle` pula a geração de instaladores. O executável fica em `src-tauri\target\debug\desktop.exe`.
