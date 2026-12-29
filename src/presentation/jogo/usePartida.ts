import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Nivel } from '../../domain/niveis';
import type { Resultado } from '../../domain/progresso';
import type { Tema } from '../../domain/temas';
import type { PartidaOficial } from '../../services/participacaoNoRanking';
import type { Sons } from '../../services/sons';
import { carregarLetra } from '../carregarLetra';
import { CenaDoCubo } from '../cubo3d/cenaDoCubo';
import { ControleDaPartida, type Vista } from './controleDaPartida';

const ESPERA_DA_LETRA_MS = 3_000;

interface OpcoesDaPartida {
  readonly nivel: Nivel;
  readonly tema: Tema;
  readonly aoVencer: (resultado: Resultado) => boolean;
  /** Nulo para quem não participa do ranking. */
  readonly pedirOficial: (() => Promise<PartidaOficial | null>) | null;
  readonly sons: Sons;
}

interface PartidaNaTela {
  /** Vai no elemento em que o cubo aparece. */
  readonly lugarDoCubo: RefObject<HTMLDivElement | null>;
  readonly controle: ControleDaPartida;
  readonly vista: Vista;
}

/** Abre o cubo 3D de um nível e acompanha a partida. O nível e o tema não mudam depois de abertos. */
export function usePartida({
  nivel,
  tema,
  aoVencer,
  pedirOficial,
  sons,
}: OpcoesDaPartida): PartidaNaTela {
  const lugarDoCubo = useRef<HTMLDivElement>(null);
  const [controle] = useState(
    () =>
      new ControleDaPartida({
        nivel,
        aoVencer: (resultado) => {
          sons.vitoria();
          return aoVencer(resultado);
        },
        sortear: Math.random,
        agora: () => performance.now(),
        pedirOficial,
      }),
  );
  const vista = useSyncExternalStore(controle.assinar, controle.verVista);

  useEffect(() => {
    const elemento = lugarDoCubo.current;
    if (!elemento) return;
    let saiu = false;
    let cena: CenaDoCubo | null = null;
    const abrir = () => {
      if (saiu) return;
      try {
        cena = new CenaDoCubo({
          elemento,
          tamanho: nivel.tamanho,
          tema,
          aoComecarGiro: controle.aoComecarGiro,
          aoGirar: controle.aoGirar,
          aoEncaixar: () => sons.encaixe(),
        });
      } catch (erro) {
        reportError(erro);
        controle.avisarSem3d();
        return;
      }
      controle.ligar(cena);
    };
    // Sem a letra do jogo, os símbolos usam a do sistema: o cubo abre do mesmo jeito.
    carregarLetra(ESPERA_DA_LETRA_MS).then(abrir, (erro: unknown) => {
      reportError(erro);
      abrir();
    });
    return () => {
      saiu = true;
      controle.desligar();
      cena?.destruir();
    };
  }, [controle, nivel, tema, sons]);

  useEffect(() => {
    const aoEsconder = () => {
      if (document.hidden) controle.pausar();
    };
    document.addEventListener('visibilitychange', aoEsconder);
    return () => document.removeEventListener('visibilitychange', aoEsconder);
  }, [controle]);

  return { lugarDoCubo, controle, vista };
}
