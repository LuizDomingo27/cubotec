import { useCallback, useEffect, useRef, useState } from 'react';
import { criarCubo, embaralhar, giroContrario, type Giro } from '../../domain/cubo';
import type { Aparencia } from './aparencias';
import { CenaDoCubo } from './cenaDoCubo';
import { carregarLetra } from './simbolos';

export const NIVEL_DE_EXEMPLO = { numero: 3, giros: 3, tema: 'Linguagens' } as const;

export type Etapa = 'parado' | 'embaralhando' | 'pronto' | 'jogando' | 'montado' | 'sem3d';

export interface Partida {
  readonly etapa: Etapa;
  readonly tempo: string;
  readonly giros: number;
  readonly podeDesfazer: boolean;
  /** Vai no elemento em que o cubo aparece. */
  readonly palco: React.RefObject<HTMLDivElement | null>;
  readonly comecar: () => void;
  readonly desfazer: () => void;
}

export function usePartida(aparencia: Aparencia): Partida {
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<CenaDoCubo | null>(null);
  const [etapa, setEtapa] = useState<Etapa>('parado');
  const historico = useRef<Giro[]>([]);
  const [giros, setGiros] = useState(0);
  const { milissegundos, iniciar, parar, zerar } = useCronometro();

  const aoGirar = useCallback(
    (giro: Giro | null, montado: boolean) => {
      if (!giro) {
        // A camada voltou ao lugar: sem nenhum giro feito, o tempo ainda não começou.
        if (historico.current.length === 0) zerar();
        return;
      }
      historico.current.push(giro);
      setGiros(historico.current.length);
      setEtapa(montado ? 'montado' : 'jogando');
      if (!montado) return;
      parar();
      if (cena.current) cena.current.podeGirar = false;
      cena.current?.comemorar();
    },
    [parar, zerar],
  );

  useEffect(() => {
    const elemento = palco.current;
    if (!elemento) return;
    let desmontado = false;
    const abrirCena = () => {
      if (desmontado) return;
      try {
        const opcoes = { elemento, aparencia, aoGirar, aoComecarGiro: iniciar };
        cena.current = new CenaDoCubo(opcoes);
      } catch (erro) {
        reportError(erro);
        setEtapa('sem3d');
      }
    };
    // Sem a letra do visual, os símbolos usam a do sistema: o cubo abre do mesmo jeito.
    carregarLetra(aparencia).then(abrirCena, (erro: unknown) => {
      reportError(erro);
      abrirCena();
    });
    return () => {
      desmontado = true;
      cena.current?.destruir();
      cena.current = null;
    };
  }, [aparencia, aoGirar, iniciar]);

  const comecar = useCallback(() => {
    const atual = cena.current;
    if (!atual) return;
    // Antes de zerar: o giro que ainda assenta pertence à partida anterior.
    atual.remontar();
    atual.podeGirar = false;
    zerar();
    historico.current = [];
    setGiros(0);
    setEtapa('embaralhando');
    const { giros: sorteados } = embaralhar(criarCubo(2), NIVEL_DE_EXEMPLO.giros, Math.random);
    void girarEmSequencia(atual, sorteados).then(() => {
      if (cena.current !== atual) return;
      atual.podeGirar = true;
      setEtapa('pronto');
    });
  }, [zerar]);

  const desfazer = useCallback(() => {
    const atual = cena.current;
    if (!atual) return;
    // O giro que ainda assenta entra no histórico agora, e é ele que se desfaz.
    atual.assentar();
    if (!atual.podeGirar) return;
    const ultimo = historico.current.pop();
    if (!ultimo) return;
    setGiros(historico.current.length);
    void atual.girar(giroContrario(ultimo));
  }, []);

  return {
    etapa,
    tempo: formatarTempo(milissegundos),
    giros,
    podeDesfazer: etapa === 'jogando' && giros > 0,
    palco,
    comecar,
    desfazer,
  };
}

function useCronometro() {
  const inicio = useRef<number | null>(null);
  const [contando, setContando] = useState(false);
  const [milissegundos, setMilissegundos] = useState(0);

  const medir = useCallback(() => {
    if (inicio.current !== null) setMilissegundos(performance.now() - inicio.current);
  }, []);

  useEffect(() => {
    if (!contando) return;
    const relogio = setInterval(medir, 100);
    return () => clearInterval(relogio);
  }, [contando, medir]);

  const iniciar = useCallback(() => {
    inicio.current ??= performance.now();
    setContando(true);
  }, []);
  const parar = useCallback(() => {
    medir();
    setContando(false);
  }, [medir]);
  const zerar = useCallback(() => {
    inicio.current = null;
    setContando(false);
    setMilissegundos(0);
  }, []);
  return { milissegundos, iniciar, parar, zerar };
}

async function girarEmSequencia(cena: CenaDoCubo, giros: readonly Giro[]): Promise<void> {
  for (const giro of giros) await cena.girar(giro);
}

function formatarTempo(milissegundos: number): string {
  const decimos = Math.floor(milissegundos / 100);
  const minutos = Math.floor(decimos / 600);
  const segundos = Math.floor((decimos % 600) / 10);
  return `${minutos}:${String(segundos).padStart(2, '0')},${decimos % 10}`;
}
