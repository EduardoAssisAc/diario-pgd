> Material da primeira etapa. Os exemplos de prévia e as propostas de banco descrevem o protótipo. Para usar a versão atual, consulte o [manual](README.md).

# Material de consulta do Diário PGD

Se este é o seu primeiro contato com Rust, comece pelo [guia passo a passo](GUIA.md). Volte aqui quando quiser aprofundar um assunto.

- **Uso do diário** — a seção 1 explica o relatório do participante.
- **Configuração** — use a seção 2 ao preparar outro computador.
- **Linguagem** — pratique as seções 3 a 6 no seu ritmo. Os exemplos de rascunho são independentes do aplicativo.
- **Arquitetura** — a seção 7 mostra como recriar a integração em outro projeto. A seção 8 é uma proposta para a próxima etapa. O banco de dados ainda não está implementado.

## 1. Comece pelo que o SGD recebe

Na cópia local do SGD, procure o **relatório do participante**. O relatório da unidade tem outro formulário. Esta leitura do código não confirma a versão publicada ou as orientações da sua chefia.

1. Confira o plano de trabalho individual e o plano gerencial. A tela considera a homologação de ambos ao determinar se pode adicionar relatório. Ao criar, indique início e fim do período e, se desejar, observações. Para dezembro inteiro seriam 01/12 a 31/12. O formulário usa datas livres.
2. Na edição, escolha uma entrega vinculada ao seu plano individual. Descreva a realização, informe o resultado e a quantidade de entregas desse tipo. Registre ocorrências que afetaram o resultado quando houver. O formulário tenta usar o resumo da entrega se receber uma descrição vazia. Prefira escrever o resultado concreto.
3. Selecione **Não alcançado**, **Ainda em andamento**, **Alcançado parcialmente** ou **Alcançado totalmente**. Não encontrei campos de horas ou percentual nesse formulário.
4. Salve o item, confira a lista e repita conforme necessário. Com pelo menos um item e em situação permitida, o participante pode escolher **Enviar para homologação**. A confirmação inclui assinatura. Revise antes de confirmar.

### Como preparar um mês

Suponha que dia 4 você investigou um erro e dia 6 publicou a correção do mesmo chamado. Registre os dois dias no diário, com a mesma entrega e referência. No fechamento, filtre pelo período, agrupe por entrega e reúna as ações relacionadas. Duas anotações podem corresponder a uma única entrega. Confira a unidade de medida do plano antes de informar a quantidade.

Exemplo fictício de texto para a descrição da entrega realizada

> Investiguei a duplicação de matrículas na consulta por turma, corrigi o filtro e validei o resultado com a coordenação. Chamado 0012. Alteração disponível em https://gitlab.example.org/equipe/app/-/merge_requests/42

Se a validação ainda dependesse de outra equipe, retire a afirmação de validação e descreva a pendência no campo de ocorrências. Não invente uma conclusão para fechar o mês.

O código da descrição reconhece URLs e destaca processos no padrão `00000.000000/2026-00`. Use o endereço completo do GitLab e, se houver, o endereço do chamado. Um número de chamado isolado serve como referência textual. Verifique o acesso da chefia ao destino. Não encontrei upload de imagens nem uma lista de tipos obrigatórios de prova. Isso não garante que qualquer referência seja suficiente para a avaliação.

**Onde conferir** a partir deste arquivo

- Formulários (sgd/relatorios/forms.py#L19) e campos e opções (sgd/relatorios/models.py#L22).
- Criação (sgd/relatorios/views.py#L157), edição e envio (sgd/relatorios/views.py#L341) e tela (sgd/material_design/templates/base/dashboard/relatorio-participante-view.html#L40).
- Formatação da descrição (sgd/relatorios/models.py#L421) e padrão SEI (sgd/sgd/utils.py#L192).

## 2. Prepare o Windows

Rust é a linguagem compilada. `rustc` transforma o programa em código nativo. `rustup` gerencia versões e componentes. Cargo cria projetos, resolve bibliotecas, compila e roda testes. Tauri hospeda a interface web em uma janela e faz a comunicação com Rust. No Windows a interface usa o WebView2.

1. Siga os [pré-requisitos do Tauri 2](https://v2.tauri.app/start/prerequisites/). Instale Microsoft C++ Build Tools com a carga de desenvolvimento para desktop com C++ e o SDK do Windows. Verifique o WebView2 Runtime.
2. Instale [Rust pelo rustup](https://www.rust-lang.org/tools/install) com o perfil padrão estável MSVC. Reabra o terminal. No VS Code, instale rust-analyzer. Para a interface, use Node LTS e npm.
3. Abra o PowerShell na pasta deste guia. Execute uma linha por vez.

```powershell
rustup show
rustc --version
cargo --version
node --version
npm --version
Set-Location laboratorio
cargo check
cargo run --example previa
cargo test
cargo fmt --check
cargo clippy --all-targets
```

A primeira compilação baixa dependências. O uso do diário projetado será local. Se faltar `link.exe`, confira a carga C++ e o SDK. Se Cargo não for reconhecido, reabra o editor e confira `%USERPROFILE%\.cargo\bin` no PATH. Se faltar um componente, execute `rustup component add rustfmt clippy`.

O exemplo deve imprimir quatro linhas começando por “Corrigi a consulta” e terminando no link. O teste verifica espaços, preservação do original, ausência de referências e descrição vazia. `check` verifica tipos sem produzir o executável final. `fmt` padroniza o código e Clippy sugere melhorias.

Abra [Cargo.toml](laboratorio/Cargo.toml), [src/lib.rs](laboratorio/src/lib.rs) e [examples/previa.rs](laboratorio/examples/previa.rs) lado a lado. O manifesto lembra package.json. Cargo.lock fixa a resolução das dependências e target contém artefatos gerados. Um pacote pode conter uma biblioteca reutilizável e vários executáveis. Cada unidade compilada é uma *crate*. Aqui o exemplo importa a biblioteca pelo nome `diario_pgd`.

## 3. Aprenda a ler uma função

Para experimentar os blocos independentes, volte à pasta do guia e execute `cargo new rascunho`. Edite `rascunho/src/main.rs` e rode `cargo run` dentro de rascunho. Blocos sem `main` são trechos para inserir na função ou definições para colocar acima dela.

```rust
fn resumo(texto: &str, total: usize) -> String {
    let texto = texto.trim();
    if total == 0 {
        texto.to_owned()
    } else {
        format!("{texto} ({total} referências)")
    }
}

fn main() {
    let mut total = 0;
    total += 2;
    println!("{}", resumo(" Ajustei o filtro ", total));
}
```

Leia a assinatura da esquerda para a direita. `fn` inicia a função. Cada parâmetro declara nome e tipo. A seta anuncia o retorno. `usize` é o inteiro sem sinal usado por `len()` e índices. A última expressão sem ponto e vírgula fornece o retorno. Adicione um ponto e vírgula depois de `format!(...)` e rode `cargo check`. O bloco passará a devolver `()`, o valor unitário, e o compilador indicará a incompatibilidade com String. Desfaça a alteração.

`let` cria uma associação imutável por padrão. `mut` permite reatribuir. Repetir `let texto` cria outra associação chamada *shadowing*. `format!` e `println!` são macros, reconhecidas pelo ponto de exclamação. A primeira cria texto e a segunda imprime.

| Tipo | Uso |
|---|---|
| bool, i32, i64, f64 | Condições, inteiros com sinal e ponto flutuante |
| char | Um valor escalar Unicode |
| String, &str | Texto próprio e visão emprestada de texto UTF-8 |
| (String, bool) | Tupla de valores com tipos possivelmente diferentes |
| [i32; 3], &[i32] | Array fixo e fatia emprestada |
| Vec<T> | Coleção dinâmica homogênea |
| HashMap<K, V> | Associação de chaves a valores |

`"ação".len()` conta bytes. `"ação".chars().count()` conta valores escalares. Para verificar se há texto útil use `trim().is_empty()`. Guarde chamados e processos como texto para preservar zeros e pontuação.

## 4. Posse e empréstimos

Em JavaScript você pode passar um objeto adiante e continuar usando a mesma referência. Em Rust pergunte primeiro quem ficará responsável pelo valor. Ao sair do escopo, o dono normalmente libera os recursos por meio de Drop.

```rust
let original = String::from("Chamado 0012");
let destino = original;
// println!("{original}"); // E0382 se remover o comentário
println!("{destino}");
```

A atribuição move a String. O buffer não foi duplicado. Inteiros simples, por sua vez, implementam Copy e continuam disponíveis. Use `clone()` quando precisar de duas cópias independentes. Se a outra função só lê, empreste.

```rust
fn tamanho(s: &str) -> usize { s.len() }
fn concluir(s: &mut String) { s.push('.'); }

fn main() {
    let mut s = String::from("Validei o filtro");
    let leitura = &s;
    println!("{}", tamanho(leitura));
    concluir(&mut s);
    println!("{s}");
}
```

Podem coexistir vários empréstimos de leitura ou um exclusivo de escrita sobre o mesmo dado. O empréstimo de leitura acima termina no último uso. Tente imprimir `leitura` novamente após `concluir`. O compilador detectará conflito porque a leitura precisa continuar válida durante a escrita. Mova a última leitura para antes da alteração ou empreste novamente depois dela.

Uma *lifetime* descreve por quanto tempo uma referência é válida. O compilador costuma inferir as relações. Com duas entradas emprestadas pode ser necessário declarar a origem da saída.

```rust
fn escolher<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.is_empty() { b } else { a }
}
```

O resultado só pode ser usado enquanto os dois empréstimos forem válidos no contexto da chamada. A anotação não prolonga a vida dos dados. Para devolver texto criado dentro da função, retorne String. É o que `preparar` faz ao juntar as linhas.

## 5. Modele o domínio

Uma `struct` reúne campos nomeados. Em `Atividade`, os campos são públicos para o exemplo poder construir o valor. `pub` define visibilidade. `use` traz um nome para o escopo. `mod` declara um módulo. Para dividir a biblioteca, mova tipos para `src/modelo.rs`, declare `pub mod modelo;` na raiz e reexporte com `pub use modelo::{Atividade, Referencia};`. Mova também os imports de Serde usados pelas derivações.

Um `enum` lembra uma união discriminada de TypeScript. Cada variante pode carregar dados diferentes. `Referencia::Chamado("0012".into())` cria uma variante com String. `into()` usa o tipo esperado para escolher uma conversão. `impl` agrupa métodos. `&self` empresta a instância. `Self` representa o tipo atual. `match` exige cobertura de todas as variantes. Acrescente uma variante temporária e veja o compilador apontar o método que precisa de tratamento.

`#[derive(Debug, Deserialize, Serialize)]` solicita implementações automáticas. Debug permite imprimir com `{:?}`. Serde converte estruturas para formatos como JSON e de volta. A variante GitLab chega como `{"GitLab":"https://gitlab.example.org/grupo/app"}`. A grafia importa.

Uma *trait* define comportamento compartilhado. Genéricos permitem reaproveitar algoritmos. `T` é um parâmetro de tipo e `T: Rotulo` exige uma implementação.

```rust
trait Rotulo {
    fn rotulo(&self) -> &str;
}
impl Rotulo for String {
    fn rotulo(&self) -> &str { self.as_str() }
}
fn mostrar<T: Rotulo>(valor: &T) {
    println!("{}", valor.rotulo());
}
```

## 6. Ausência, erros e coleções

`Option<T>` distingue `Some(valor)` de `None`. `Result<T, E>` distingue `Ok(valor)` de `Err(erro)`. Uma atividade sem comprovante pode ser válida. Uma descrição vazia impede gerar o texto no laboratório.

```rust
let ids = vec!["0012", "0013"];
if let Some(primeiro) = ids.first() {
    println!("{primeiro}");
}
let linhas: Vec<String> = ids.iter()
    .map(|id| format!("Chamado {id}"))
    .collect();
println!("{}", linhas.join("\n"));
```

`first()` lida com a lista vazia. `|id|` inicia uma função anônima, chamada *closure*. Iteradores são preguiçosos. `collect` consome o iterador e constrói a lista. `iter()` empresta, `iter_mut()` permite mudar elementos e `into_iter()` sobre um Vec próprio consome o vetor. Use `for` quando uma sequência de passos for mais clara, como em `preparar`. `while` repete sob condição. `loop` repete até uma saída como `break`.

Em `previa.rs`, `preparar(&item)?` extrai o conteúdo de Ok ou retorna cedo com o erro convertido para o tipo esperado. Isso funciona porque `main` devolve Result. `Ok(())` indica sucesso sem conteúdo. Em testes, `unwrap()` faz o teste falhar se o sucesso esperado não ocorrer. Em comandos da aplicação, trate falhas e devolva mensagens úteis.

**Exercício resolvido**. Acrescente esta função em lib.rs antes dos testes. Ela seleciona por mês e entrega, mantém a ordem recebida e interrompe a operação se uma descrição for inválida. Pressupõe datas ISO válidas e mês AAAA-MM já validado.

```rust
pub fn mensal(itens: &[Atividade], mes: &str, entrega: &str)
    -> Result<String, String>
{
    let prefixo = format!("{mes}-");
    let mut blocos = Vec::new();
    for item in itens {
        if item.data.starts_with(&prefixo) && item.entrega == entrega {
            blocos.push(preparar(item)?);
        }
    }
    Ok(blocos.join("\n\n"))
}
```

Teste dezembro e janeiro, duas entregas no mesmo mês e uma seleção vazia. O último caso produz texto vazio. Na interface, desative o botão de copiar nesse caso. A função não deduz quantidade nem resultado.

## 7. Faça a ponte com Tauri 2

O projeto já está criado. Os passos a seguir explicam como reproduzi-lo em uma pasta vazia. Para executar a versão pronta, siga o [README](README.md). Na pasta deste guia, siga o [criador de projetos](https://v2.tauri.app/start/create-project/). Use `npm create tauri-app@latest`, nome `desktop`, npm, TypeScript, React e TypeScript nas escolhas correspondentes. Entre em desktop, rode `npm install` e `npm run tauri dev`. Confira a janela padrão. Encerre com Ctrl+C antes de alterar o projeto.

O frontend fica em `desktop/src`. O processo nativo está em `desktop/src-tauri`. Em `src-tauri/Cargo.toml`, dentro da seção existente `[dependencies]`, inclua uma linha. O caminho é relativo ao manifesto.

```toml
diario_pgd = { path = "../../laboratorio" }
```

Em `src-tauri/src/lib.rs`, defina o comando no nível do módulo, fora de `run`.

```rust
#[tauri::command]
fn gerar_previa(item: diario_pgd::Atividade) -> Result<String, String> {
    diario_pgd::preparar(&item)
}
```

No Builder existente, inclua o comando no registro. Se o modelo ainda usa `greet`, mantenha os dois na mesma chamada.

```rust
.invoke_handler(tauri::generate_handler![greet, gerar_previa])
```

Em `src/App.tsx`, adicione o import apenas se ainda não existir. Declare a função abaixo e associe-a a um botão com `type="button" onClick={testar}`.

```tsx
import { invoke } from "@tauri-apps/api/core";

async function testar() {
  try {
    const texto = await invoke<string>("gerar_previa", {
      item: {
        data: "2026-12-18",
        entrega: "Manutenção",
        descricao: "Corrigi o filtro por turma.",
        referencias: [{ Chamado: "0012" }],
      },
    });
    window.alert(texto);
  } catch (erro) {
    window.alert(String(erro));
  }
}
```

Rode `npm run tauri dev`. Clique no botão na janela nativa e depois teste uma descrição com espaços. A chave `item` corresponde ao parâmetro Rust. Tauri desserializa os dados, executa o comando e resolve a Promise com Ok ou a rejeita com Err. `invoke<string>` orienta TypeScript, sem validar os dados durante a execução. Verifique o nome registrado se o comando não for encontrado e a estrutura JSON se os argumentos forem inválidos. Consulte [Calling Rust from the frontend](https://v2.tauri.app/develop/calling-rust/).

Uma Promise no React não torna o processamento Rust automaticamente paralelo. `async fn` produz um futuro e `.await` permite aguardar sua conclusão. Para uma prévia curta, o comando síncrono basta. Para trabalho bloqueante demorado, use uma tarefa de bloqueio com `tauri::async_runtime::spawn_blocking` e trate tanto falhas da tarefa quanto o resultado da operação. Para distribuir localmente, `npm run tauri build` usa a configuração de empacotamento do projeto.

## 8. Planeje a persistência local

O laboratório termina na prévia. Para a próxima etapa, use SQLite em um arquivo no diretório de dados locais do aplicativo. Crie a pasta na inicialização. Um esquema inicial seria

```sql
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS atividade (
    id INTEGER PRIMARY KEY,
    data TEXT NOT NULL,
    entrega TEXT NOT NULL,
    descricao TEXT NOT NULL CHECK(length(trim(descricao)) > 0),
    impedimento TEXT
);
CREATE TABLE IF NOT EXISTS referencia (
    id INTEGER PRIMARY KEY,
    atividade_id INTEGER NOT NULL REFERENCES atividade(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL CHECK(tipo IN ('chamado','processo','gitlab')),
    valor TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS por_data ON atividade(data, entrega);
```

- Valide datas de calendário antes de gravar em AAAA-MM-DD. Use a data local selecionada pelo usuário. Uma conversão para UTC perto da meia-noite pode mudar o dia.
- Com rusqlite, abra a conexão, habilite chaves estrangeiras em cada conexão e execute o esquema. Grave atividade e referências na mesma transação. Só confirme após todas as inserções.
- Passe valores como parâmetros. Para dezembro, consulte `WHERE data >= ?1 AND data < ?2 ORDER BY entrega, data, id` com 2026-12-01 e 2027-01-01. Reúna referências pelo identificador da atividade.
- Para começar, abra uma conexão por operação. Se mantiver a conexão compartilhada, estude `State` do Tauri e `Mutex`. O guard de um Mutex libera a trava ao sair de escopo. Evite manter a trava durante um `.await`.
- Antes de confiar seus registros ao aplicativo, teste fechar e reabrir, editar uma referência, simular falha e restaurar uma cópia de backup em outro arquivo. Para copiar com o banco aberto, use uma rotina de backup do SQLite.
- Mantenha somente as referências necessárias. O diário não precisa de imagens, horas, percentuais, credenciais do GitLab ou de acesso direto ao SGD.

## 9. Roteiro de revisão

1. Explique por que `preparar` recebe `&Atividade` e retorna String. A entrada continua com o chamador e o texto produzido precisa sobreviver à função.
2. Faça um teste falhar antes de rejeitar um chamado vazio. Depois use `match` para extrair o valor, aplique `trim` e retorne Err se estiver vazio.
3. Substitua o alerta por um campo de texto editável. Confira se uma revisão da prévia deixa o registro original intacto.
4. Teste o fechamento de um mês com uma atividade sem referência, várias referências em outra e duas anotações do mesmo chamado. Compare o texto com a entrega do plano.

Para aprofundar a linguagem, siga [The Rust Programming Language](https://doc.rust-lang.org/book/) nos capítulos 3 a 6, 8 a 11 e 13. Depois estude ponteiros inteligentes, concorrência e programação assíncrona nos capítulos 15 a 17. Pratique com [Rustlings](https://rustlings.rust-lang.org/). Para consultar assinaturas e exemplos locais, rode `rustup doc --std`.
