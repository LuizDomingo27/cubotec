// Service worker: guarda o site no aparelho e o entrega quando falta internet.
// VERSAO e ARQUIVOS são escritos no começo do arquivo por scripts/gerarTrabalhador.ts.
//
// A versão nova só assume quando todas as abas da antiga fecham. Assim, um jogo aberto
// nunca fica sem os arquivos com que começou.

const PREFIXO = 'cubotec-';
const GUARDADO = `${PREFIXO}${VERSAO}`;
const PAGINA = '/';
/** Com a rede ruim, melhor abrir o jogo guardado do que esperar. */
const ESPERA_DA_REDE_MS = 3_000;

self.addEventListener('install', (evento) => evento.waitUntil(guardarSite()));
self.addEventListener('activate', (evento) => evento.waitUntil(apagarVersoesAntigas()));
self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  if (request.mode === 'navigate') evento.respondWith(abrirPagina(request));
  else if (ARQUIVOS.includes(pathname)) evento.respondWith(abrirArquivo(request));
});

async function guardarSite() {
  const guardado = await caches.open(GUARDADO);
  // `no-cache` confere com o servidor, para não guardar uma página velha com arquivos novos.
  await guardado.addAll(ARQUIVOS.map((arquivo) => new Request(arquivo, { cache: 'no-cache' })));
}

async function apagarVersoesAntigas() {
  const antigos = (await caches.keys()).filter(
    (nome) => nome.startsWith(PREFIXO) && nome !== GUARDADO,
  );
  await Promise.all(antigos.map((nome) => caches.delete(nome)));
}

/** A página vem da rede, para o jogador receber a versão nova, e do aparelho se a rede falhar. */
async function abrirPagina(pedido) {
  const desistencia = new AbortController();
  const espera = setTimeout(() => desistencia.abort(), ESPERA_DA_REDE_MS);
  try {
    const resposta = await fetch(pedido, { signal: desistencia.signal });
    if (resposta.status < 500) return resposta;
    return (await buscarGuardado(PAGINA)) ?? resposta;
  } catch (erro) {
    const guardada = await buscarGuardado(PAGINA);
    if (guardada) return guardada;
    throw erro;
  } finally {
    // Depois da resposta, desistir cortaria a página no meio.
    clearTimeout(espera);
  }
}

/** Os outros arquivos têm a versão no nome ou são trocados junto com ela. */
async function abrirArquivo(pedido) {
  return (await buscarGuardado(pedido)) ?? fetch(pedido);
}

async function buscarGuardado(pedido) {
  const guardado = await caches.open(GUARDADO);
  return guardado.match(pedido, { ignoreVary: true });
}
