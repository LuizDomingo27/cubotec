/** Barradas em qualquer parte de uma palavra, mesmo coladas em outras letras. */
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
  'siririca',
  'suruba',
  'xoxota',
] as const;

/** Curtas ou parecidas com palavras comuns: só são barradas sozinhas. */
const SO_INTEIRAS: ReadonlySet<string> = new Set([
  'bicha',
  'cu',
  'foda',
  'fdp',
  'nazi',
  'pica',
  'pqp',
  'puta',
  'puto',
  'rola',
  'sexo',
  'shit',
  'vadia',
  'viado',
  'vsf',
  'vtnc',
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
/** Letras que ocupam lugar e não têm desenho. */
const SEM_DESENHO = /[\s\u2800\p{Default_Ignorable_Code_Point}]/gu;
const ACENTOS = /\p{M}/gu;
const LETRAS_REPETIDAS = /(.)\1+/g;
const NUMEROS = /\d+/g;
/** O que separa letras soltas, como em "m.e.r.d.a". */
const ENTRE_LETRAS_SOLTAS = /(?<![a-z])([a-z])[^a-z]+(?=[a-z](?![a-z]))/g;

/**
 * Pega os casos comuns, e não todos: o que escapar, o dono do jogo apaga à mão. A lista
 * é curta de propósito, para não barrar nomes de verdade.
 */
export function apelidoOfensivo(apelido: string): boolean {
  if (ENDERECO_DE_SITE.test(apelido)) return true;
  const escrito = semDisfarce(apelido);
  return [
    escrito,
    // "meeerda" esconde uma palavra, mas "corpora" não é "corporra": por isso, os dois.
    escrito.replace(LETRAS_REPETIDAS, '$1'),
    // Um número pode imitar uma letra, como em "m3rda", ou só enfeitar, como em "puta1".
    semDisfarce(apelido.replace(NUMEROS, ' ')),
  ].some(temOfensa);
}

/** Uma linha do ranking sem nome nenhum pareceria um defeito. */
export function apelidoInvisivel(apelido: string): boolean {
  return apelido.replace(SEM_DESENHO, '') === '';
}

function temOfensa(texto: string): boolean {
  const palavras = texto.replace(ENTRE_LETRAS_SOLTAS, '$1').split(/[^a-z]+/);
  return palavras.some(
    (palavra) =>
      SO_INTEIRAS.has(palavra) || EM_QUALQUER_PARTE.some((parte) => palavra.includes(parte)),
  );
}

function semDisfarce(apelido: string): string {
  const semAcento = apelido.normalize('NFKD').replace(ACENTOS, '').toLowerCase();
  return [...semAcento].map((letra) => LETRA_DO_DISFARCE.get(letra) ?? letra).join('');
}
