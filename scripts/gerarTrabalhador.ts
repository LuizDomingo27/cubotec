import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';

const MODELO = 'src/infrastructure/trabalhador.js';
const TRABALHADOR = 'sw.js';
/** Lido pela Cloudflare, que não o entrega como arquivo do site. */
const FORA_DO_SITE = ['_headers', TRABALHADOR];

/** Escreve em `sw.js` a lista do que guardar no aparelho e uma versão que muda com o conteúdo. */
export function gerarTrabalhador(): Plugin {
  let raiz = '';
  let site = '';
  return {
    name: 'cubotec-trabalhador',
    apply: 'build',
    configResolved: ({ root, build }) => {
      raiz = root;
      site = resolve(root, build.outDir);
    },
    writeBundle: {
      order: 'post',
      sequential: true,
      handler: async () => {
        const modelo = await readFile(join(raiz, MODELO), 'utf8');
        const arquivos = await listarArquivos(site);
        const versao = createHash('sha256').update(modelo);
        for (const arquivo of arquivos) {
          versao.update(arquivo).update(await readFile(join(site, arquivo)));
        }
        const inicio = [
          `const VERSAO = ${JSON.stringify(versao.digest('hex').slice(0, 12))};`,
          `const ARQUIVOS = ${JSON.stringify(arquivos.map(paraEndereco))};`,
        ];
        await writeFile(join(site, TRABALHADOR), `${inicio.join('\n')}\n${modelo}`);
      },
    },
  };
}

async function listarArquivos(pasta: string): Promise<string[]> {
  const itens = await readdir(pasta, { recursive: true, withFileTypes: true });
  return itens
    .filter((item) => item.isFile())
    .map((item) =>
      join(item.parentPath, item.name)
        .slice(pasta.length + 1)
        .replaceAll('\\', '/'),
    )
    .filter((arquivo) => !FORA_DO_SITE.includes(arquivo))
    .sort();
}

/** A Cloudflare redireciona /index.html para /, e página redirecionada não abre sem internet. */
function paraEndereco(arquivo: string): string {
  return arquivo === 'index.html' ? '/' : `/${arquivo}`;
}
