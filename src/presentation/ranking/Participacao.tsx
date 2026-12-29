import { useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import type { ParticipacaoNoRanking } from '../../services/participacaoNoRanking';
import { TEXTOS } from '../textos';

interface Propriedades {
  readonly ranking: ParticipacaoNoRanking;
  readonly jogador: Jogador;
}

/** Entrar no ranking e sair dele. Ninguém aparece sem pedir. */
export function Participacao({ ranking, jogador }: Propriedades): ReactNode {
  const participa = useSyncExternalStore(ranking.assinar, ranking.ver).has(jogador.id);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  /** Faz o pedido com os botões parados e mostra o que ele responder. */
  const pedir = (acao: () => Promise<string>) => {
    setOcupado(true);
    setAviso('');
    acao()
      .then(setAviso, (erro: unknown) => {
        reportError(erro);
        setAviso(TEXTOS.ranking.entradas.semContato);
      })
      .finally(() => setOcupado(false));
  };
  const entrar = () => pedir(async () => TEXTOS.ranking.entradas[await ranking.entrar(jogador)]);
  const sair = () => pedir(async () => TEXTOS.ranking.saidas[await ranking.sair(jogador.id)]);

  return (
    <aside className="convite participacao">
      {participa ? (
        <Inscrito ocupado={ocupado} aoSair={sair} />
      ) : (
        <>
          <div>
            <h2>{TEXTOS.ranking.convite}</h2>
            <p>{TEXTOS.ranking.condicoes(jogador.apelido)}</p>
          </div>
          <button type="button" className="botao principal" disabled={ocupado} onClick={entrar}>
            {TEXTOS.ranking.entrar}
          </button>
        </>
      )}
      <p className="retorno" role="status">
        {aviso}
      </p>
    </aside>
  );
}

interface PropriedadesDoInscrito {
  readonly ocupado: boolean;
  readonly aoSair: () => void;
}

function Inscrito({ ocupado, aoSair }: PropriedadesDoInscrito) {
  const [confirmando, setConfirmando] = useState(false);
  if (confirmando) {
    return (
      <div className="confirmacao" role="alertdialog" aria-label={TEXTOS.ranking.sair}>
        <p>{TEXTOS.ranking.confirmar}</p>
        <div className="respostas">
          <button type="button" className="botao" autoFocus onClick={() => setConfirmando(false)}>
            {TEXTOS.jogadores.cancelar}
          </button>
          <button type="button" className="botao perigo" disabled={ocupado} onClick={aoSair}>
            {TEXTOS.ranking.sair}
          </button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div>
        <h2>{TEXTOS.ranking.participando}</h2>
        <p>{TEXTOS.ranking.oQueVale}</p>
      </div>
      <button type="button" className="botao discreto" onClick={() => setConfirmando(true)}>
        {TEXTOS.ranking.sair}
      </button>
    </>
  );
}
