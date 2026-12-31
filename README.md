# Diário PGD

Aplicativo local para registrar atividades e preparar o relatório mensal do participante no SGD.

## Como fechar o mês

1. Abra **Diário PGD** e escolha o mês pelas setas. Se estiver preenchendo dezembro em janeiro, volte um mês.
2. Clique em **Nova atividade** e confirme a data. Use o nome da entrega do seu plano individual. Ao digitar, você poderá reaproveitar nomes já cadastrados.
3. Descreva o que fez e o resultado. Em **Comprovantes**, clique em **Adicionar** para cada chamado, processo SEI ou link do GitLab. Registre impedimentos quando houver e salve.
4. Para corrigir ou excluir uma atividade, use o lápis ao lado dela. A busca filtra a lista de atividades. O relatório sempre considera o mês inteiro.
5. Abra **Relatório**. O diário reúne as atividades pelo nome da entrega em ordem de data, ignorando diferenças entre maiúsculas e minúsculas. Nomes escritos de outras formas podem criar grupos separados.
6. Revise o texto de cada grupo. Se dois registros se referirem à mesma demanda, você pode resumir o texto antes de copiar. **Alterações no relatório são temporárias** e se perdem ao mudar de aba ou mês. Para guardar uma correção, edite o registro na aba Atividades.
7. No SGD, crie o relatório do período, selecione a entrega correspondente e cole a descrição e os impedimentos nos respectivos campos. Informe manualmente resultado e quantidade conforme o plano. Verifique os comprovantes antes de assinar e enviar.

O aplicativo não envia dados ao SGD. Os registros não incluem horas, percentuais ou imagens. A importação pelo Dot ainda não está implementada.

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
