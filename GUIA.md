> Material da primeira etapa. Os exemplos de prévia e as propostas de banco descrevem o protótipo. Para usar a versão atual, consulte o [manual](README.md).

# Sua primeira leitura de Rust no Diário PGD

De onde vem o texto **Chamado 0012** que aparece na prévia? Vamos seguir esse número desde o clique no React até a resposta do Rust.

Primeiro, [abra o aplicativo e faça o teste](README.md#abra-o-aplicativo). Se preferir só acompanhar a leitura, os trechos abaixo já mostram o caminho. Eles foram retirados ou simplificados a partir do projeto. Você só precisa editar um arquivo no exercício opcional do final.

## 1. O que o botão envia?

Abra [App.tsx](desktop/src/App.tsx) e procure por `invoke`. Essa função permite que o React peça ao Tauri para executar uma função Rust. Uma função exposta dessa forma é chamada de **comando**.

Para facilitar a leitura, imagine os dados do formulário em uma variável separada.

```tsx
const item = {
  data: "2026-12-18",
  entrega: "Manutenção",
  descricao: "Corrigi o filtro de matrículas.",
  referencias: [{ Chamado: "0012" }],
};

const texto = await invoke<string>("gerar_previa", { item });
```

Você já conhece o `await` do React. Aqui ele espera o comando `gerar_previa` terminar. O `<string>` indica ao TypeScript que esperamos receber texto em caso de sucesso.

**Observe o número.** Ele já veio do React, escrito entre aspas para preservar os zeros à esquerda. Nesta tela de teste, só a descrição muda quando você digita.

## 2. Como o Rust recebe esses dados?

Abra [o arquivo de comandos do Tauri](desktop/src-tauri/src/lib.rs). Ele contém apenas uma função que o React pode chamar nesta versão.

```rust
#[tauri::command]
fn gerar_previa(item: diario_pgd::Atividade) -> Result<String, String> {
    diario_pgd::preparar(&item)
}
```

Vamos ler uma parte de cada vez.

| Trecho | Como ler |
|---|---|
| `#[tauri::command]` | Prepare esta função para receber chamadas do aplicativo. |
| `fn gerar_previa` | Defina uma função chamada gerar_previa. |
| `item: diario_pgd::Atividade` | Receba um argumento chamado item, do tipo Atividade definido na biblioteca diario_pgd. |
| `->` | A seguir vem o tipo da resposta. |
| `Result<String, String>` | A função pode devolver um texto de sucesso ou uma mensagem de erro. |
| `diario_pgd::preparar(&item)` | Peça à biblioteca que prepare o texto usando os dados recebidos. |

O `::` indica onde procurar um nome. Pense em `diario_pgd::preparar` como “a função preparar da biblioteca diario_pgd”. Essa biblioteca é o código da pasta `laboratorio`.

No mesmo arquivo, `generate_handler![gerar_previa]` registra o comando. É assim que o Tauri sabe qual função executar quando o React envia esse nome.

## 3. O que é uma Atividade?

Abra [a biblioteca Rust](laboratorio/src/lib.rs). Procure por `struct Atividade`. Se você estivesse descrevendo os mesmos campos em TypeScript, poderia começar assim.

```ts
type Atividade = {
  data: string;
  entrega: string;
  descricao: string;
  referencias: Referencia[];
};
```

Veja a estrutura correspondente em Rust.

```rust
pub struct Atividade {
    pub data: String,
    pub entrega: String,
    pub descricao: String,
    pub referencias: Vec<Referencia>,
}
```

- `struct` reúne campos em um tipo que você pode usar para criar valores.
- `pub` permite que outras partes do projeto acessem esse tipo ou campo.
- `String` guarda um texto que pertence à atividade.
- `Vec<Referencia>` é uma lista que pode ter zero, uma ou várias referências.

O Serde é a biblioteca que ajuda a converter os dados enviados pelo React em valores Rust. No código, `Deserialize` permite essa leitura e `Serialize` permite a conversão no sentido inverso.

### Como o Rust distingue um chamado de um processo?

```rust
pub enum Referencia {
    Chamado(String),
    Processo(String),
    GitLab(String),
}
```

Cada referência representa uma das três opções do `enum`. A lista pode combinar as três. O objeto `{ Chamado: "0012" }` vira um valor da opção `Chamado`.

No mesmo arquivo, procure por `impl Referencia`. O `impl` reúne funções associadas a esse tipo. O método `texto` usa `match` para escolher o formato conforme a opção recebida.

```rust
Self::Chamado(id) => format!("Chamado {id}"),
```

Leia essa linha assim. Se a referência for um chamado, dê ao número o nome `id` e monte o texto com a palavra “Chamado” antes dele. É aqui que `"0012"` vira `"Chamado 0012"`.

## 4. Por que aparece um & antes de item?

Imagine que você precisa ler a descrição duas vezes. A função que monta a prévia só precisa consultar a atividade. Quem chamou a função pode continuar usando o registro depois.

```rust
diario_pgd::preparar(&item)
```

O `&` cria uma referência. Em Rust, chamamos isso de **empréstimo**. A função recebe acesso de leitura ao valor. O código que criou `item` continua sendo o dono dele.

Uma forma de lembrar a diferença é observar a assinatura que cada função pede.

| Parâmetro | O que a função recebe |
|---|---|
| `item: Atividade` | A própria atividade. A posse passa para a função. |
| `item: &Atividade` | Acesso para consultar a atividade. |
| `item: &mut Atividade` | Acesso exclusivo para alterar a atividade enquanto durar o empréstimo. |

O comando recebe a atividade e a empresta para `preparar`. Essa é a diferença entre as duas assinaturas que você acabou de ler.

## 5. O que acontece se a descrição estiver vazia?

Leia o início de `preparar` em [laboratorio/src/lib.rs](laboratorio/src/lib.rs).

```rust
let descricao = item.descricao.trim();
if descricao.is_empty() {
    return Err("Descreva o que foi feito.".into());
}
```

`let` cria uma variável local. `trim()` permite ler o texto sem os espaços das extremidades. `is_empty()` verifica se sobrou algo. Por isso, digitar três espaços produz a mesma mensagem que apagar tudo.

`Err` representa uma falha prevista. O `.into()` converte o texto da mensagem para o tipo esperado, aqui uma `String`. No React, a chamada cai no bloco `catch`.

Se houver uma descrição válida, a função continua.

```rust
let mut linhas = vec![descricao.to_owned()];
for referencia in &item.referencias {
    linhas.push(referencia.texto());
}
Ok(linhas.join("\n"))
```

1. `vec!` cria uma lista com a descrição. `to_owned()` faz uma cópia do trecho de texto para a lista guardar.
2. `mut` permite alterar a lista. Sem ele, o compilador reclamaria quando tentássemos adicionar uma linha.
3. O `for` percorre as referências. Para cada uma, `push` acrescenta o texto formatado.
4. `join("\n")` junta as linhas com uma quebra de linha entre elas. `Ok` sinaliza sucesso.

**Por que a última linha não termina em ponto e vírgula?** Em Rust, a última expressão de um bloco fornece o valor do bloco. Nesse caso, o valor de `Ok(...)` volta para quem chamou a função. Em TypeScript, você escreveria um `return` explícito.

## 6. Experimente sem abrir a interface

Vamos rodar um exemplo que usa a mesma função `preparar`. Abra outro PowerShell. Estes comandos podem ser executados mesmo com o aplicativo aberto.

```powershell
Set-Location "$HOME\Documents\GitHub\diario-pgd\laboratorio"
cargo run --example previa
```

O Cargo é a ferramenta que compila e executa o código Rust. O comando acima escolhe o arquivo [examples/previa.rs](laboratorio/examples/previa.rs). Ele usa dados próprios, diferentes dos que aparecem na janela.

```text
Corrigi a consulta de matrículas e validei o filtro por turma.
Chamado 0012
Processo SEI 00000.000000/2026-00
https://gitlab.example.org/equipe/app/-/merge_requests/42
```

**Exercício opcional.** Nesse arquivo de exemplo, troque apenas `"0012"` por `"0045"`, salve e execute o comando novamente. Qual linha deve mudar?

<details>
<summary>Conferir a resposta</summary>

A segunda linha passa a mostrar **Chamado 0045**. A janela continua exibindo 0012 porque o React cria seu próprio item. Os dois caminhos usam a mesma regra para transformar o número em texto. Volte o exemplo para 0012 ao terminar.

</details>

Na mesma pasta, execute o teste automatizado.

```powershell
cargo test
```

Procure a linha com `1 passed` e `0 failed`. O teste confere se o texto original permanece intacto, se o chamado aparece corretamente, se uma atividade sem referências funciona e se uma descrição em branco gera erro. Uma seção posterior com zero testes de documentação é esperada.

## Antes de avançar

Tente explicar em voz alta quem fornece o número do chamado, quem acrescenta a palavra “Chamado” e quem mostra o resultado. Se você identificou o React, o método `Referencia::texto` e novamente o React, já entendeu o percurso principal.

Para praticar a linguagem, siga para [funções e tipos](REFERENCIA.md#3-aprenda-a-ler-uma-função) e depois [posse e empréstimos](REFERENCIA.md#4-posse-e-empréstimos). Os tópicos de banco de dados e concorrência podem esperar.
