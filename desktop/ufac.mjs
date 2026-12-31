import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";

const versao = "549815a02c0db3a7c2e74caea789cc91dcae442d"; // UFAC 3.1.1
const repo =
  process.env.UFAC_DS ||
  join(homedir(), "Documents", "GitLab-UFAC", "Docs", "design-system-ufac");
const destino = "src/ufac";
const arquivos = [
  ...["Inter.woff2", "Inter.ttf", "Inter-LICENSE.txt", "tokens.css"].map(
    (f) => "tokens/" + f,
  ),
  ...["base", "botao", "campo", "modal", "badge", "indicador"].map(
    (c) => "componentes/" + c + "/" + c + ".css",
  ),
  ...[
    "aplicacao.css",
    "aplicacao.js",
    "ufac-logo-branca.svg",
    "ufac-simbolo.svg",
  ].map((f) => "estruturas/aplicacao/" + f),
];
const marca = join(destino, "VERSAO");
if (
  !existsSync(marca) ||
  readFileSync(marca, "utf8") !== versao ||
  arquivos.some((f) => !existsSync(join(destino, f)))
) {
  for (const arquivo of arquivos) {
    const saida = join(destino, arquivo);
    mkdirSync(dirname(saida), { recursive: true });
    writeFileSync(
      saida,
      execFileSync(
        "git",
        ["-C", repo, "show", versao + ":pacotes/" + arquivo],
        { maxBuffer: 8000000 },
      ),
    );
  }
  writeFileSync(marca, versao);
}
