import '@fontsource-variable/onest';
// Antes das telas, para os estilos delas valerem sobre os de base.
import './presentation/estilos/tokens.css';
import './presentation/estilos/base.css';
import './presentation/estilos/cartoes.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { criarInscricoesNoAparelho } from './infrastructure/inscricoesNoAparelho';
import { criarInstalacao } from './infrastructure/instalacaoNoNavegador';
import { criarJogadoresNoAparelho } from './infrastructure/jogadoresNoAparelho';
import { criarPreferenciasNoAparelho } from './infrastructure/preferenciasNoAparelho';
import { criarProgressoNoAparelho } from './infrastructure/progressoNoAparelho';
import { criarRankingNaInternet } from './infrastructure/rankingNaInternet';
import { criarSons } from './infrastructure/sonsNoAparelho';
import { ligarUsoSemInternet, protegerRecordes } from './infrastructure/usoSemInternet';
import { App, type Servicos } from './presentation/App';
import { carregarLetra } from './presentation/carregarLetra';
import { LimiteDeErro } from './presentation/LimiteDeErro';
import { ParticipacaoNoRanking } from './services/participacaoNoRanking';
import { ServicoDeJogadores } from './services/servicoDeJogadores';
import { ServicoDePreferencias } from './services/servicoDePreferencias';

const ESPERA_DA_LETRA_MS = 1_500;

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('A página está sem o elemento #raiz');

const abrirArmazenamento = () => localStorage;
const aoFalhar = (erro: Error) => reportError(erro);

const preferencias = new ServicoDePreferencias(
  criarPreferenciasNoAparelho(abrirArmazenamento),
  aoFalhar,
);
const servicos: Servicos = {
  preferencias,
  jogadores: new ServicoDeJogadores({
    jogadores: criarJogadoresNoAparelho(abrirArmazenamento),
    progressoDe: (jogador) => criarProgressoNoAparelho(abrirArmazenamento, jogador),
    // Ninguém cria dois jogadores no mesmo milissegundo.
    novoId: () => String(Date.now()),
    aoFalhar,
  }),
  ranking: new ParticipacaoNoRanking({
    servidor: criarRankingNaInternet((endereco, opcoes) => fetch(endereco, opcoes)),
    inscricoes: criarInscricoesNoAparelho(abrirArmazenamento),
    aoFalhar,
  }),
  sons: criarSons(() => preferencias.ver().mudo),
  instalacao: criarInstalacao(),
};

// Se a letra chegasse depois das telas, os textos mudariam de tamanho e os botões sairiam
// do lugar, às vezes no meio de um toque.
carregarLetra(ESPERA_DA_LETRA_MS)
  .catch(reportError)
  .finally(() =>
    createRoot(raiz).render(
      <StrictMode>
        <LimiteDeErro>
          <App servicos={servicos} />
        </LimiteDeErro>
      </StrictMode>,
    ),
  );

// O navegador só avisa as outras abas, e não a que gravou.
addEventListener('storage', () => {
  servicos.jogadores.atualizar();
  servicos.preferencias.atualizar();
  servicos.ranking.atualizar();
});

/** Leva ao ranking o apelido trocado e a saída pedida, agora ou quando a internet voltar. */
const porRankingEmDia = () => {
  const { jogadores } = servicos.jogadores.ver();
  servicos.ranking.porEmDia(jogadores).catch(reportError);
};
porRankingEmDia();
servicos.jogadores.assinar(porRankingEmDia);
addEventListener('online', porRankingEmDia);

protegerRecordes().catch(reportError);
// No desenvolvimento, o site guardado esconderia as mudanças.
if (import.meta.env.PROD) ligarUsoSemInternet().catch(reportError);
