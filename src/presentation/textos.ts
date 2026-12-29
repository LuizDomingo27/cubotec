import { ehMestre, NIVEIS, type Nivel } from '../domain/niveis';
import type { Vista } from './jogo/controleDaPartida';

/** Os textos das telas. Os nomes das coleções e das tecnologias estão em domain/colecoes.ts. */
export const TEXTOS = {
  jogo: 'Cubotec',
  semLigacao:
    'Os símbolos são desenhos do Cubotec. O jogo não tem ligação com as marcas citadas, que são dos seus donos.',
  carregando: 'Abrindo o cubo',

  niveis: {
    cubo: '2×2',
    montados: 'Níveis montados',
    lista: 'Níveis do cubo 2×2',
    comDica: 'com dica',
    aberto: 'jogar',
    fechado: 'fechado',
    semGuardar: 'Este navegador não está guardando seus tempos. Eles somem quando a página fechar.',
    numero: (nivel: Nivel) => (ehMestre(nivel) ? 'M' : String(nivel.numero)),
    jogar: (nivel: Nivel) => `Jogar o ${nomeDoNivel(nivel).replace('Nível', 'nível')}`,
    descricao: ({ colecao, giros }: Nivel) =>
      `${colecao.nome}, ${giros} ${giros === 1 ? 'giro' : 'giros'}`,
  },

  partida: {
    voltar: 'Níveis',
    sigla: ({ numero }: Nivel) => `N${numero}`,
    regua: (nivel: Nivel) => `Nível ${nivel.numero} de ${NIVEIS.length}`,
    cubo: (nivel: Nivel) => `Cubo 2×2 com símbolos de ${nivel.colecao.nome}`,
    giros: 'Giros',
    recorde: 'Recorde',
    semRecorde: 'Sem tempo',
    desfazer: 'Desfazer',
    dica: 'Dica',
    reiniciar: 'Reiniciar',
    deNovo: 'De novo',
    pausar: 'Pausar',
    continuar: 'Continuar',
    pausada: 'Partida pausada',
    verNiveis: 'Ver os níveis',
    teclado: 'Teclado: C B E D F T giram, com Shift ao contrário. Setas viram o cubo.',
  },

  erro: {
    titulo: 'O jogo parou de funcionar',
    explicacao: 'Seus recordes continuam guardados neste aparelho.',
    recarregar: 'Abrir de novo',
  },
} as const;

export function nomeDoNivel(nivel: Nivel): string {
  return ehMestre(nivel) ? 'Nível Mestre' : `Nível ${nivel.numero}`;
}

/** A frase acima do tempo, que diz o que está acontecendo ou o que fazer agora. */
export function avisoDaPartida({ etapa, dica, usouDica, novoRecorde }: Vista): string {
  if (dica && etapa !== 'pausada') {
    return dica.quartos === 2
      ? 'Gire a camada acesa duas vezes, no sentido em que ela balança'
      : 'Gire a camada acesa no sentido em que ela balança';
  }
  switch (etapa) {
    case 'abrindo':
      return TEXTOS.carregando;
    case 'embaralhando':
      return 'Embaralhando';
    case 'pronta':
      return 'Arraste uma camada. O tempo começa no primeiro giro';
    case 'jogando':
      return usouDica
        ? 'Partida com dica não vale recorde'
        : 'Arraste fora do cubo para ver as outras faces';
    case 'pausada':
      return TEXTOS.partida.pausada;
    case 'montada':
      if (usouDica) return 'Montado com dica, sem valer recorde';
      return novoRecorde ? 'Montado. Este é o seu novo recorde' : 'Montado';
    case 'sem3d':
      return 'Este navegador não conseguiu abrir o cubo 3D. Atualize o navegador ou tente em outro';
  }
}
