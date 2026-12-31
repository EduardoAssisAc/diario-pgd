# Diário PGD

Aplicativo local para registrar atividades e preparar o relatório mensal do participante no SGD.

## Registro diário

1. Selecione o mês e clique em **Nova atividade**. Confira a data e informe o sistema, o resumo e a descrição. Exemplo de resumo — “Portal do Servidor — Correção da exportação de crachás”.
2. Selecione a entrega do PTI. A sugestão usa palavras do resumo e da descrição. Confira se o trabalho é desenvolvimento, suporte ou manutenção corretiva.
3. Adicione chamados, processos ou links do GitLab. Escolha uma referência principal ou deixe o campo vazio para usar o primeiro comprovante. Os demais continuam disponíveis nos detalhes.
4. Revise o aviso de possível duplicata quando duas atividades do mês tiverem descrições iguais ou compartilharem comprovantes. Trabalhos distintos podem ter o mesmo chamado.

## Lançamento SGD

Abra o diário oficial e selecione **Lançamento SGD** no aplicativo. Selecione o mês, filtre por sistema, entrega ou situação e use as setas ou a lista para escolher a atividade. O contador mede os registros marcados no mês inteiro.

- Use **Editar** para alterar o registro local. Confira a data, o item do plano e a referência principal antes de copiar os campos. Os números dos chamados aparecem como GLPI#12345.
- No SGD, confira a quantidade, escolha o resultado e, se desejar, preencha as horas. Salve no SGD. Só depois marque **Já registrei no SGD** no aplicativo.
- A marcação é local, reversível e persiste no banco. Se editar um registro já lançado, revise a alteração também no SGD. Não há sincronização automática.
- Em **Relatório**, confira o consolidado mensal das três entregas com uma referência principal por atividade. Os ajustes feitos na prévia são temporários. Os filtros da lista não afetam o consolidado.

## Dados e automação

A primeira abertura atualiza bancos antigos, preservando o nome do sistema e deixando a entrega como “A classificar” até a revisão. Faça backup antes de atualizar. Uma marcação feita em uma página HTML separada não é sincronizada.

Para futuras importações pelo Dot, o modelo Item em [relatorio.ts](desktop/src/relatorio.ts) separa sistema, entrega, resumo, descrição, referências, referência principal, impedimento, data e marcação local. A revisão humana continua necessária. Não há envio automático nem importador de agentes nesta versão.

## Arquivos e backup

O banco fica em `%LOCALAPPDATA%\br.dev.diariopgd\diario.sqlite`. O botão **Backup** cria uma cópia de todos os meses na pasta **Diário PGD** dentro de Documentos e informa o caminho completo. Guarde a cópia em local autorizado. O arquivo SQLite não tem senha.

Para restaurar, feche o aplicativo, guarde uma cópia do banco atual em outra pasta e copie o backup escolhido para a pasta do banco com o nome `diario.sqlite`. A restauração substitui todos os meses pela versão da cópia.

## Desenvolvimento

Com Rust, WebView2, ferramentas C++ do Windows e Node 24 instalados, abra o PowerShell na raiz do repositório.

```powershell
Set-Location desktop
npm.cmd ci
npm.cmd run tauri dev
```

Para testar e compilar, execute na pasta `desktop`.

```powershell
node --test relatorio.test.mjs
cargo test --manifest-path src-tauri/Cargo.toml --lib
npm.cmd run tauri build -- --no-bundle
```

O executável fica em `src-tauri\target\release\desktop.exe`. O banco permanece na pasta de dados do usuário quando o executável é atualizado.

[Mapa dos arquivos](desktop/README.md) · [Guia didático do protótipo](GUIA.md) · [Referência de Rust e SGD](REFERENCIA.md)
