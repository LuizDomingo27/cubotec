import type { RepositorioDoRanking } from '../services/servicoDoRanking';
import { lerNumero, lerTexto, type Banco } from './banco';
import { migrar } from './migracoes';

const INCLUIR_JOGADOR =
  'INSERT INTO jogadores (id, resumo_da_chave, apelido, entrou_em) VALUES (?, ?, ?, ?)';
const ABRIR_PARTIDA =
  'INSERT INTO partidas (id, jogador, nivel, embaralhamento, aberta_em) VALUES (?, ?, ?, ?, ?)';
const BUSCAR_PARTIDA = `SELECT id, jogador, nivel, embaralhamento, aberta_em, concluida
  FROM partidas WHERE id = ?`;
const GUARDAR_TEMPO = `INSERT INTO tempos (jogador, nivel, tempo, feito_em) VALUES (?, ?, ?, ?)
  ON CONFLICT (jogador, nivel) DO UPDATE SET tempo = excluded.tempo, feito_em = excluded.feito_em
  WHERE excluded.tempo < tempos.tempo`;
const MELHORES = `SELECT jogadores.apelido, tempos.tempo
  FROM tempos JOIN jogadores ON jogadores.id = tempos.jogador
  WHERE tempos.nivel = ?
  ORDER BY tempos.tempo, tempos.feito_em, tempos.jogador
  LIMIT ?`;
/** No empate, fica na frente quem chegou antes. A ordem é a mesma de MELHORES. */
const LUGAR = `SELECT jogadores.apelido, meu.tempo, 1 + (
    SELECT count(*) FROM tempos
    WHERE tempos.nivel = meu.nivel
      AND (tempos.tempo, tempos.feito_em, tempos.jogador) < (meu.tempo, meu.feito_em, meu.jogador)
  ) AS lugar
  FROM tempos AS meu JOIN jogadores ON jogadores.id = meu.jogador
  WHERE meu.jogador = ? AND meu.nivel = ?`;

export function criarRankingNoBanco(banco: Banco): RepositorioDoRanking {
  migrar(banco);
  return {
    incluirJogador: ({ id, resumoDaChave, apelido, entrouEm }) => {
      banco.consultar(INCLUIR_JOGADOR, id, resumoDaChave, apelido, entrouEm);
    },
    buscarResumoDaChave: (jogador) => {
      const [linha] = banco.consultar(
        'SELECT resumo_da_chave FROM jogadores WHERE id = ?',
        jogador,
      );
      return linha ? lerTexto(linha, 'resumo_da_chave') : null;
    },
    renomearJogador: (jogador, apelido) => {
      banco.consultar('UPDATE jogadores SET apelido = ? WHERE id = ?', apelido, jogador);
    },
    apagarJogador: (jogador) => {
      banco.consultar('DELETE FROM jogadores WHERE id = ?', jogador);
    },
    abrirPartida: ({ id, jogador, nivel, embaralhamento, abertaEm }) => {
      banco.consultar(ABRIR_PARTIDA, id, jogador, nivel, embaralhamento, abertaEm);
    },
    buscarPartida: (id) => {
      const [linha] = banco.consultar(BUSCAR_PARTIDA, id);
      return linha
        ? {
            id,
            jogador: lerTexto(linha, 'jogador'),
            nivel: lerTexto(linha, 'nivel'),
            embaralhamento: lerTexto(linha, 'embaralhamento'),
            abertaEm: lerNumero(linha, 'aberta_em'),
            concluida: lerNumero(linha, 'concluida') === 1,
          }
        : null;
    },
    apagarPartida: (id) => {
      banco.consultar('DELETE FROM partidas WHERE id = ?', id);
    },
    apagarPartidasAbertasAntesDe: (instante) => {
      banco.consultar('DELETE FROM partidas WHERE aberta_em < ?', instante);
    },
    concluirPartida: ({ partida: { id, jogador, nivel }, tempo, feitoEm }) => {
      banco.transacao(() => {
        banco.consultar('UPDATE partidas SET concluida = 1 WHERE id = ?', id);
        banco.consultar(GUARDAR_TEMPO, jogador, nivel, tempo, feitoEm);
      });
    },
    melhores: (nivel, quantos) =>
      banco.consultar(MELHORES, nivel, quantos).map((linha) => ({
        apelido: lerTexto(linha, 'apelido'),
        tempo: lerNumero(linha, 'tempo'),
      })),
    lugarDe: (jogador, nivel) => {
      const [linha] = banco.consultar(LUGAR, jogador, nivel);
      return linha
        ? {
            lugar: lerNumero(linha, 'lugar'),
            apelido: lerTexto(linha, 'apelido'),
            tempo: lerNumero(linha, 'tempo'),
          }
        : null;
    },
  };
}
