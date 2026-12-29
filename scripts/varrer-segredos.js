// Procura senhas e chaves no que vai entrar no commit. O repositório é público:
// uma chave enviada já vazou, mesmo que o commit seguinte a apague.
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const IMAGEM = 'zricethezav/gitleaks:v8.30.1';
const VARRER = ['stdin', '--redact', '--no-banner'];

const { stdout: diferencas, status } = spawnSync('git', ['diff', '--cached', '--unified=0'], {
  maxBuffer: 256 * 1024 * 1024,
});
if (status !== 0) falhar('Não consegui ler o que está preparado para o commit.');
// Só o que entra: o commit que apaga uma chave precisa passar.
const mudancas = diferencas
  .toString()
  .split('\n')
  .filter((linha) => linha.startsWith('+'))
  .join('\n');
if (mudancas === '') process.exit(0);

const instalado = varrer('gitleaks', VARRER);
const resultado = instalado.error
  ? varrer('docker', ['run', '--rm', '--interactive', IMAGEM, ...VARRER])
  : instalado;

if (resultado.error || resultado.status === 125) {
  falhar('O Gitleaks não rodou. Instale-o ou abra o Docker, e tente o commit de novo.');
}
if (resultado.status !== 0) falhar('O Gitleaks achou um possível segredo. O commit foi barrado.');

function varrer(programa, argumentos) {
  return spawnSync(programa, argumentos, {
    input: mudancas,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
}

function falhar(motivo) {
  process.stderr.write(`${motivo}\n`);
  process.exit(1);
}
