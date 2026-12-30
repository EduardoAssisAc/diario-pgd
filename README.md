# Diário PGD

O Diário PGD ajuda a preparar o texto que você vai copiar para o relatório do SGD. Nesta primeira versão, você escreve uma atividade e vê como ela fica junto do número de um chamado fictício.

**Use dados de exemplo.** A prévia desaparece ao fechar a janela. O aplicativo ainda não salva atividades nem envia informações ao SGD.

## Abra o aplicativo

Neste computador, o ambiente já está configurado. Se estiver em outro Windows, consulte a [preparação do ambiente](REFERENCIA.md#2-prepare-o-windows).

Abra um novo PowerShell e entre na pasta que contém a interface do aplicativo.

```powershell
Set-Location "$HOME\Documents\GitHub\diario-pgd\desktop"
```

Se acabou de clonar o repositório, execute `npm.cmd ci` uma vez nessa pasta para instalar as dependências. Na instalação que já preparamos, pule esse passo.

Agora inicie o aplicativo.

```powershell
npm.cmd run tauri dev
```

Mantenha o terminal aberto. Na primeira execução, você verá várias linhas com a palavra `Compiling`. É o Rust preparando o programa. Aguarde a janela **Diário PGD**.

## Faça seu primeiro teste

1. Substitua a descrição por `Corrigi o filtro de matrículas.`
2. Clique em **Gerar prévia**.
3. Confira se aparecem estas duas linhas.

```text
Corrigi o filtro de matrículas.
Chamado 0012
```

Agora apague a descrição e clique novamente. A mensagem **Descreva o que foi feito.** indica que a validação funcionou.

Para encerrar, feche a janela. Se o terminal continuar ocupado, pressione Ctrl+C.

## Escolha o que quer aprender

| Quero… | Onde começar |
|---|---|
| Entender o que acontece quando clico no botão | [Guia passo a passo](GUIA.md) |
| Localizar arquivos ou resolver um erro ao iniciar | [Mapa do aplicativo](desktop/README.md) |
| Preparar o texto do relatório mensal | [Campos do SGD e exemplo](REFERENCIA.md#1-comece-pelo-que-o-sgd-recebe) |
| Estudar Rust com mais profundidade | [Material de consulta](REFERENCIA.md) |

## Próximas etapas

Vamos adicionar o armazenamento local com SQLite e a revisão mensal por entrega. Depois, vamos avaliar como usar o Dot para importar atividades de dezembro de 2026, revisar os registros e evitar duplicações. Mantenha dados de trabalho, comprovantes e credenciais fora do Git.
