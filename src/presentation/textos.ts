import { quantasPecas } from '../domain/cubo';
import { MAXIMO_DE_JOGADORES } from '../domain/jogadores';
import { NIVEIS, type Nivel } from '../domain/niveis';
import type { Situacao } from '../domain/progresso';
import type { Tema } from '../domain/temas';
import { formatarTempo } from './formatarTempo';
import type { Entrada, Envio, Saida } from '../services/participacaoNoRanking';
import type { Vista } from './jogo/controleDaPartida';

interface Atalho {
  readonly teclas: readonly string[];
  readonly efeito: string;
}

/**
 * Os textos das telas. Os nomes dos temas e das tecnologias estão em domain/temas.ts,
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
    /** Depois do apelido de quem está jogando. */
    montou: (quantos: number) => `montou ${quantos} de ${NIVEIS.length}`,
    pecas: ({ tamanho }: Nivel) => `${quantasPecas(tamanho)} peças`,
    embaralhado: ({ tamanho }: Nivel) => `${quantasPecas(tamanho)} peças, totalmente embaralhado`,
    comoAbrir: (chave: Nivel) =>
      `Monte o ${nomeDoTamanho(chave)} para abrir. Com dica também vale.`,
    irPara: (nivel: Nivel) => `Ir para o ${nomeDoTamanho(nivel)}`,
    semGuardar: 'Este navegador não está guardando seus tempos. Eles somem quando a página fechar.',
    jogar: 'Jogar',
    jogarQual: (nivel: Nivel) => `Jogar o ${nomeDoTamanho(nivel)}`,
  },

  tema: {
    titulo: 'Tema',
    /** Duas das tecnologias que aparecem no desenho. */
    exemplos: ({ tecnologias }: Tema) => `${tecnologias.frente}, ${tecnologias.cima}`,
  },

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
    vazio: 'Ninguém tem tempo ainda. Monte um cubo sem dica para abrir a tabela.',
    semTempo: 'Sem tempo',
    abas: 'De onde são os tempos',
    aparelho: 'Neste aparelho',
  },

  ranking: {
    titulo: 'Ranking',
    explicacao: 'Os dez melhores tempos de cada nível, entre quem entrou no ranking.',
    convite: 'Apareça no ranking',
    condicoes: (apelido: string) =>
      `O apelido ${apelido} e os tempos das próximas partidas ficam à vista de todos. Dá para sair quando quiser, e tudo é apagado.`,
    entrar: 'Entrar no ranking',
    participando: 'Você está no ranking',
    oQueVale: 'Valem as partidas sem dica, com internet no começo e no fim.',
    sair: 'Sair do ranking',
    confirmar:
      'Sair apaga do ranking o seu apelido e os seus tempos. Não dá para desfazer. Os tempos deste aparelho continuam.',
    entradas: {
      entrou: 'Pronto. A próxima partida que você abrir já vale.',
      apelido: 'O ranking não aceita este apelido. Mude o apelido em Jogadores e tente de novo.',
      semContato: 'Sem contato com o ranking. Confira a internet e tente de novo.',
      semGuardar:
        'Este navegador não está guardando dados. Sem isso, não daria para sair do ranking depois.',
    } satisfies Record<Entrada, string>,
    saidas: {
      saiu: 'Você saiu, e o ranking apagou os seus dados.',
      pendente: 'Você saiu. O ranking apaga os seus dados quando o jogo abrir com internet.',
    } satisfies Record<Saida, string>,
    semContato: 'Sem contato com o ranking. Confira a internet.',
    tentarDeNovo: 'Tentar de novo',
    buscando: 'Buscando',
    ninguem: 'Ninguém ainda',
    voce: 'Você',
    enviarDeNovo: 'Enviar de novo',
  },

  jogadores: {
    titulo: 'Jogadores',
    explicacao: 'Cada jogador tem os próprios níveis e tempos, guardados neste aparelho.',
    trocar: (apelido: string) => `Jogador: ${apelido}. Trocar`,
    lista: 'Jogadores deste aparelho',
    jogando: 'Jogando',
    montados: 'Níveis montados',
    novo: 'Novo jogador',
    apelido: 'Apelido',
    entrar: 'Entrar',
    editar: (apelido: string) => `Editar ${apelido}`,
    salvar: 'Salvar',
    remover: 'Remover',
    cancelar: 'Cancelar',
    confirmar: (apelido: string) =>
      `Remover ${apelido} apaga também os níveis montados e os tempos. Não dá para desfazer.`,
    confirmarNoRanking: (apelido: string) =>
      `Remover ${apelido} apaga também os níveis montados e os tempos, aqui e no ranking. Não dá para desfazer.`,
    recusas: {
      vazio: 'Escreva um apelido',
      repetido: 'Já tem alguém com esse apelido',
      cheio: `Cabem até ${MAXIMO_DE_JOGADORES} jogadores. Remova um para entrar outro`,
    },
  },

  partida: {
    voltar: 'Níveis',
    regua: ({ numero }: Nivel) => `Nível ${numero} de ${NIVEIS.length}`,
    cubo: (nivel: Nivel, tema: Tema) => `Cubo ${nomeDoTamanho(nivel)}, tema ${tema.nome}`,
    proximo: (nivel: Nivel) => `Cubo ${nomeDoTamanho(nivel)}`,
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

export function nomeDoTamanho({ tamanho }: Nivel): string {
  return `${tamanho}×${tamanho}`;
}

export function nomeDoNivel({ numero }: Nivel): string {
  return `Nível ${numero}`;
}

/** Em que pé está o nível, por extenso. */
export function fraseDaSituacao({ numero }: Nivel, situacao: Situacao): string {
  switch (situacao.estado) {
    case 'montado': {
      const { recorde } = situacao;
      return recorde === null ? 'Montado com dica' : `Montado em ${formatarTempo(recorde)}`;
    }
    case 'aberto':
      return numero === 1 ? 'Comece por aqui' : 'Próximo nível';
    case 'fechado':
      return 'Fechado';
  }
}

/** O mesmo, no espaço curto do cartão. */
export function sinalDaSituacao(situacao: Situacao): string {
  switch (situacao.estado) {
    case 'montado':
      return situacao.recorde === null ? 'Com dica' : formatarTempo(situacao.recorde);
    case 'aberto':
      return 'Próximo';
    case 'fechado':
      return 'Fechado';
  }
}

/** A frase perto do cubo, que diz o que está acontecendo ou o que fazer agora. */
export function avisoDaPartida(vista: Vista): string {
  const { etapa, dica, usouDica, novoRecorde, reiniciada, ranking } = vista;
  if (dica && etapa !== 'pausada') {
    return dica.quartos === 2
      ? 'Gire a camada acesa duas vezes, no sentido em que ela balança'
      : 'Gire a camada acesa no sentido em que ela balança';
  }
  switch (etapa) {
    case 'abrindo':
      return reiniciada ? 'Embaralhando de novo' : TEXTOS.carregando;
    case 'pronta':
      if (usouDica) return 'Partida com dica não vale recorde';
      if (ranking === 'valendo') return 'Vale para o ranking. O tempo começa no primeiro giro';
      if (ranking === 'naoVale') {
        return 'Esta partida não vale para o ranking. O tempo fica só neste aparelho';
      }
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

export type AndamentoDoEnvio = Envio | { readonly estado: 'enviando' };

/** O que o ranking fez com a vitória, que durou `tempo`. */
export function resultadoDoEnvio(envio: AndamentoDoEnvio, tempo: number): string {
  switch (envio.estado) {
    case 'enviando':
      return 'Enviando para o ranking';
    case 'aceito': {
      const lugar = `${envio.lugar}º lugar no ranking`;
      return envio.recorde === tempo ? lugar : `${lugar}, com ${formatarTempo(envio.recorde)}`;
    }
    case 'recusado':
      return 'O ranking não aceitou esta partida';
    case 'semContato':
      return 'Sem contato com o ranking';
  }
}
