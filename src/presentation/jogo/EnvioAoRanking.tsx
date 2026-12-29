import { useEffect, useState, type ReactNode } from 'react';
import type { VitoriaDoRanking } from '../../domain/ranking';
import type { Envio } from '../../services/participacaoNoRanking';
import { resultadoDoEnvio, TEXTOS, type AndamentoDoEnvio } from '../textos';

const ENVIANDO: AndamentoDoEnvio = { estado: 'enviando' };

interface Propriedades {
  readonly vitoria: VitoriaDoRanking;
  readonly aoEnviar: (vitoria: VitoriaDoRanking) => Promise<Envio>;
}

/** Envia a vitória assim que aparece e conta em que lugar ela ficou. */
export function EnvioAoRanking({ vitoria, aoEnviar }: Propriedades): ReactNode {
  const [envio, setEnvio] = useState<AndamentoDoEnvio>(ENVIANDO);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let saiu = false;
    const mostrar = (resultado: Envio) => {
      if (!saiu) setEnvio(resultado);
    };
    // O servidor aceita a mesma partida duas vezes sem contar de novo.
    aoEnviar(vitoria).then(mostrar, (erro: unknown) => {
      reportError(erro);
      mostrar({ estado: 'semContato' });
    });
    return () => {
      saiu = true;
    };
  }, [vitoria, aoEnviar, tentativa]);

  const enviarDeNovo = () => {
    setEnvio(ENVIANDO);
    setTentativa((anterior) => anterior + 1);
  };
  return (
    <div className="envio" role="status">
      <p>{resultadoDoEnvio(envio, vitoria.tempo)}</p>
      {envio.estado === 'semContato' && (
        <button type="button" className="botao" onClick={enviarDeNovo}>
          {TEXTOS.ranking.enviarDeNovo}
        </button>
      )}
    </div>
  );
}
