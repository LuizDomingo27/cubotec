import { MAXIMO_DE_JOGADORES } from '../domain/jogadores';
import { ehMestre, niveisDoTamanho, type Nivel } from '../domain/niveis';
import type { Vista } from './jogo/controleDaPartida';

/**
 * Os textos das telas. Os nomes das coleções e das tecnologias estão em domain/colecoes.ts,
 * e o apelido do primeiro jogador, em domain/jogadores.ts.
 */
export const TEXTOS = {
  jogo: 'Cubotec',
  semLigacao:
    'Os símbolos são desenhos do Cubotec. O jogo não tem ligação com as marcas citadas, que são dos seus donos.',
  carregando: 'Abrindo o cubo',

  niveis: {
    montados: 'Níveis montados',
    lista: (tamanho: number) => `Níveis do cubo ${nomeDoTamanho(tamanho)}`,
    fechados: (tamanho: number, chave: Nivel) =>
      `O ${nomeDoTamanho(tamanho)} abre quando você montar o ${nivelNoMeioDaFrase(chave)}.`,
    comDica: 'com dica',
    aberto: 'jogar',
    fechado: 'fechado',
    semGuardar: 'Este navegador não está guardando seus tempos. Eles somem quando a página fechar.',
    numero: (nivel: Nivel) => (ehMestre(nivel) ? 'M' : String(nivel.numero)),
    jogar: (nivel: Nivel) => `Jogar o ${nivelNoMeioDaFrase(nivel)}`,
    descricao: ({ colecao, giros }: Nivel) =>
      `${colecao.nome}, ${giros} ${giros === 1 ? 'giro' : 'giros'}`,
  },

  tamanhos: 'Tamanho do cubo',

  instalar: {
    botao: 'Instale o jogo para abrir direto da tela inicial, em tela cheia e sem internet.',
    manual:
      'Para jogar em tela cheia e sem internet, toque em Compartilhar e em Adicionar à Tela de Início. Lá o jogo começa do zero: os tempos daqui ficam só neste navegador.',
    aceitar: 'Instalar',
    recusar: 'Não quero',
    entendi: 'Entendi',
  },

  tempos: {
    titulo: 'Tempos',
    vazio: (tamanho: number) =>
      `Ninguém tem tempo no ${nomeDoTamanho(tamanho)} ainda. Vale montar um nível sem dica.`,
    semTempo: 'Sem tempo',
  },

  jogadores: {
    titulo: 'Jogadores',
    explicacao: 'Cada jogador tem os próprios níveis e tempos, guardados só neste aparelho.',
    trocar: (apelido: string) => `Jogador: ${apelido}. Trocar`,
    lista: 'Jogadores deste aparelho',
    jogando: 'jogando',
    novo: 'Novo jogador',
    apelido: 'Apelido',
    entrar: 'Entrar',
    editar: (apelido: string) => `Editar ${apelido}`,
    salvar: 'Salvar',
    remover: 'Remover',
    cancelar: 'Cancelar',
    confirmar: (apelido: string) =>
      `Remover ${apelido} apaga também os níveis montados e os tempos. Não dá para desfazer.`,
    recusas: {
      vazio: 'Escreva um apelido',
      repetido: 'Já tem alguém com esse apelido',
      cheio: `Cabem até ${MAXIMO_DE_JOGADORES} jogadores. Remova um para entrar outro`,
    },
  },

  partida: {
    voltar: 'Níveis',
    sigla: ({ tamanho, numero }: Nivel) => `${nomeDoTamanho(tamanho)} N${numero}`,
    regua: ({ tamanho, numero }: Nivel) => `Nível ${numero} de ${niveisDoTamanho(tamanho).length}`,
    cubo: ({ tamanho, colecao }: Nivel) =>
      `Cubo ${nomeDoTamanho(tamanho)}, coleção ${colecao.nome}`,
    silenciar: 'Silenciar',
    ligarSom: 'Ligar o som',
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
    teclado: (tamanho: number) =>
      `Teclado: C B E D F T giram, com Shift ao contrário.${camadasDeDentro(tamanho)} Setas viram o cubo.`,
  },

  erro: {
    titulo: 'O jogo parou de funcionar',
    explicacao: 'Seus recordes continuam guardados neste aparelho.',
    recarregar: 'Abrir de novo',
  },
} as const;

export function nomeDoTamanho(tamanho: number): string {
  return `${tamanho}×${tamanho}`;
}

export function nomeDoNivel(nivel: Nivel): string {
  return ehMestre(nivel) ? 'Nível Mestre' : `Nível ${nivel.numero}`;
}

/** O nome de um nível no botão de quem acabou de montar outro. */
export function nomeDoDestino(montado: Nivel, destino: Nivel): string {
  if (destino.tamanho !== montado.tamanho) return `Cubo ${nomeDoTamanho(destino.tamanho)}`;
  return ehMestre(destino) ? 'Mestre' : nomeDoNivel(destino);
}

function nivelNoMeioDaFrase(nivel: Nivel): string {
  return `${nomeDoNivel(nivel).replace('Nível', 'nível')} do ${nomeDoTamanho(nivel.tamanho)}`;
}

/** Do 4×4 em diante, a metade de lá é alcançada pela letra da face oposta. */
function camadasDeDentro(tamanho: number): string {
  if (tamanho < 3) return '';
  return tamanho < 5
    ? ' 2 antes da letra gira a camada de dentro.'
    : ' 2 ou 3 antes da letra giram as camadas de dentro.';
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
