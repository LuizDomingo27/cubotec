/** Barradas em qualquer parte do apelido, mesmo coladas em outras letras. */
const EM_QUALQUER_PARTE = [
  'arrombad',
  'boquete',
  'buceta',
  'caralh',
  'cuzao',
  'cuzinho',
  'estupr',
  'fuck',
  'hitler',
  'merda',
  'nazis',
  'nigger',
  'pedofil',
  'piroca',
  'porra',
  'punhet',
  'putaria',
  'shit',
  'siririca',
  'suruba',
  'vadia',
  'viado',
  'xoxota',
] as const;

/** Curtas ou parecidas com palavras comuns: só são barradas sozinhas. */
const SO_INTEIRAS: ReadonlySet<string> = new Set([
  'bicha',
  'cu',
  'foda',
  'fdp',
  'pau',
  'pica',
  'puta',
  'puto',
  'rola',
  'sexo',
  'vsf',
]);

/** Letras trocadas por números e sinais parecidos. */
const LETRA_DO_DISFARCE: ReadonlyMap<string, string> = new Map([
  ['0', 'o'],
  ['1', 'i'],
  ['3', 'e'],
  ['4', 'a'],
  ['5', 's'],
  ['7', 't'],
  ['@', 'a'],
  ['$', 's'],
  ['!', 'i'],
]);

/** Um ranking público não serve de anúncio. */
const ENDERECO_DE_SITE = /https?:|www\.|\.(?:com|net|org|br|io|me|xyz)\b/i;
const ACENTOS = /\p{M}/gu;
const LETRAS_REPETIDAS = /(.)\1+/g;

/**
 * Pega os casos comuns, e não todos: o que escapar, o dono do jogo apaga à mão. A lista
 * é curta de propósito, para não barrar nomes de verdade.
 */
export function apelidoOfensivo(apelido: string): boolean {
  if (ENDERECO_DE_SITE.test(apelido)) return true;
  const escrito = semDisfarce(apelido);
  // Dos dois jeitos: "meeerda" esconde uma palavra, mas "corpora" não é "corporra".
  return temOfensa(escrito) || temOfensa(escrito.replace(LETRAS_REPETIDAS, '$1'));
}

function temOfensa(texto: string): boolean {
  const palavras = texto.split(/[^a-z]+/);
  const junto = palavras.join('');
  return (
    palavras.some((palavra) => SO_INTEIRAS.has(palavra)) ||
    EM_QUALQUER_PARTE.some((proibida) => junto.includes(proibida))
  );
}

function semDisfarce(apelido: string): string {
  const semAcento = apelido.normalize('NFKD').replace(ACENTOS, '').toLowerCase();
  return [...semAcento].map((letra) => LETRA_DO_DISFARCE.get(letra) ?? letra).join('');
}
