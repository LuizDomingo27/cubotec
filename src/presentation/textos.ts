import { MAXIMO_DE_JOGADORES } from '../domain/jogadores';
import { ehMestre, NIVEIS, niveisDoTamanho, type Nivel } from '../domain/niveis';
import type { Progresso } from '../domain/progresso';
import type { Vista } from './jogo/controleDaPartida';

interface Atalho {
  readonly teclas: readonly string[];
  readonly efeito: string;
}

/**
 * Os textos das telas. Os nomes das coleções e das tecnologias estão em domain/colecoes.ts,
 * e o apelido do primeiro jogador, em domain/jogadores.ts.
 */
export const TEXTOS = {
  jogo: 'Cubotec',
  semLigacao:
    'Os símbolos são desenhos do Cubotec. O jogo não tem ligação com as marcas citadas, que são dos seus donos.',
  carregando: 'Abrindo o cubo',
  navegacao: 'Telas do jogo',

  niveis: {
    titulo: 'Níveis',
    montados: 'Níveis montados',
    chamada: (progresso: Progresso) => {
      if (progresso.size === 0) return 'Comece por aqui';
      return progresso.size < NIVEIS.length
        ? 'Próximo nível'
        : 'Tudo montado. Agora, bata seus tempos';
    },
    lista: (tamanho: number) => `Níveis do cubo ${nomeDoTamanho(tamanho)}`,
    fechados: (tamanho: number, chave: Nivel) =>
      `O ${nomeDoTamanho(tamanho)} abre quando você montar o ${nivelNoMeioDaFrase(chave)}.`,
    comDica: 'Com dica',
    fechado: 'Fechado',
    semGuardar: 'Este navegador não está guardando seus tempos. Eles somem quando a página fechar.',
    jogar: 'Jogar',
    jogarQual: (nivel: Nivel) => `Jogar o ${nivelNoMeioDaFrase(nivel)}`,
    giros: ({ giros }: Nivel) => `${giros} ${giros === 1 ? 'giro' : 'giros'}`,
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
    explicacao: 'Os melhores tempos de quem joga neste aparelho. Partida com dica não entra.',
    vazio: (tamanho: number) =>
      `Ninguém tem tempo no ${nomeDoTamanho(tamanho)} ainda. Monte um nível sem dica para abrir a tabela.`,
    semTempo: 'Sem tempo',
  },

  jogadores: {
    titulo: 'Jogadores',
    explicacao: 'Cada jogador tem os próprios níveis e tempos, guardados só neste aparelho.',
    trocar: (apelido: string) => `Jogador: ${apelido}. Trocar`,
    lista: 'Jogadores deste aparelho',
    jogando: 'Jogando',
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
    tempo: 'Tempo',
    teclado: 'Teclado',
    /** As teclas e o que elas fazem. O 2×2 não tem camada de dentro. */
    atalhos: (tamanho: number): readonly Atalho[] => [
      {
        teclas: ['C', 'B', 'E', 'D', 'F', 'T'],
        efeito: 'Cima, baixo, esquerda, direita, frente e trás',
      },
      { teclas: ['Shift'], efeito: 'Com a letra, gira ao contrário' },
      ...(tamanho > 2
        ? [
            {
              teclas: tamanho < 5 ? ['2'] : ['2', '3'],
              efeito: 'Antes da letra, gira a camada de dentro',
            },
          ]
        : []),
      { teclas: ['←', '↑', '↓', '→'], efeito: 'Viram o cubo inteiro' },
    ],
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

/** A frase perto do cubo, que diz o que está acontecendo ou o que fazer agora. */
export function avisoDaPartida(vista: Vista): string {
  const { etapa, dica, usouDica, novoRecorde, reiniciada } = vista;
  if (dica && etapa !== 'pausada') {
    return dica.quartos === 2
      ? 'Gire a camada acesa duas vezes, no sentido em que ela balança'
      : 'Gire a camada acesa no sentido em que ela balança';
  }
  switch (etapa) {
    case 'abrindo':
      return TEXTOS.carregando;
    case 'pronta':
      return reiniciada
        ? 'Cubo embaralhado de novo. O tempo começa no primeiro giro'
        : 'Arraste uma camada. O tempo começa no primeiro giro';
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
