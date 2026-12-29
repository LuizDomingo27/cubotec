import { expect, it } from 'vitest';
import { TEMAS } from '../../../src/domain/temas';
import { ArmazenamentoIndisponivelError } from '../../../src/services/armazenamento';
import {
  PREFERENCIAS_INICIAIS,
  ServicoDePreferencias,
  type Preferencias,
  type RepositorioDePreferencias,
} from '../../../src/services/servicoDePreferencias';

it('começa com som, e lembra de quem silenciou na próxima visita', () => {
  const repositorio = emMemoria();
  const servico = new ServicoDePreferencias(repositorio, falharNoTeste);
  expect(servico.ver().mudo).toBe(false);
  servico.alternarSom();
  expect(new ServicoDePreferencias(repositorio, falharNoTeste).ver().mudo).toBe(true);
});

it('lembra de quem dispensou o convite para instalar, sem mexer no som', () => {
  const repositorio = emMemoria();
  const servico = new ServicoDePreferencias(repositorio, falharNoTeste);
  servico.alternarSom();
  servico.dispensarInstalacao();
  expect(repositorio.carregar()).toMatchObject({ mudo: true, dispensouInstalacao: true });
});

it('começa no primeiro tema, e lembra do escolhido na próxima visita', () => {
  const repositorio = emMemoria();
  const servico = new ServicoDePreferencias(repositorio, falharNoTeste);
  expect(servico.ver().tema).toBe(TEMAS[0]);
  servico.escolherTema(TEMAS[2]);
  expect(new ServicoDePreferencias(repositorio, falharNoTeste).ver().tema).toBe(TEMAS[2]);
});

it('silencia mesmo quando o aparelho não guarda, e avisa a tela', () => {
  const falhas: unknown[] = [];
  const bloquear = () => {
    throw new ArmazenamentoIndisponivelError('bloqueado');
  };
  const servico = new ServicoDePreferencias({ carregar: bloquear, salvar: bloquear }, (erro) =>
    falhas.push(erro),
  );
  let avisos = 0;
  servico.assinar(() => avisos++);
  servico.alternarSom();
  expect([servico.ver().mudo, avisos, falhas.length]).toEqual([true, 1, 2]);
});

it('não desfaz a escolha feita em outra aba', () => {
  const repositorio = emMemoria();
  const abaA = new ServicoDePreferencias(repositorio, falharNoTeste);
  const abaB = new ServicoDePreferencias(repositorio, falharNoTeste);
  abaA.dispensarInstalacao();
  abaB.alternarSom();
  expect(repositorio.carregar()).toMatchObject({ mudo: true, dispensouInstalacao: true });
});

it('mostra o tema escolhido em outra aba assim que ela avisa', () => {
  const repositorio = emMemoria();
  const abaA = new ServicoDePreferencias(repositorio, falharNoTeste);
  const abaB = new ServicoDePreferencias(repositorio, falharNoTeste);
  let avisos = 0;
  abaB.assinar(() => avisos++);
  abaA.escolherTema(TEMAS[1]);
  abaB.atualizar();
  expect([abaB.ver().tema, avisos]).toEqual([TEMAS[1], 1]);
});

it('não esquece as escolhas quando o aparelho lê mas não grava', () => {
  const cheio: RepositorioDePreferencias = {
    carregar: () => PREFERENCIAS_INICIAIS,
    salvar: () => {
      throw new ArmazenamentoIndisponivelError('sem espaço');
    },
  };
  const servico = new ServicoDePreferencias(cheio, () => undefined);
  servico.alternarSom();
  servico.dispensarInstalacao();
  expect(servico.ver()).toMatchObject({ mudo: true, dispensouInstalacao: true });
});

function emMemoria(): RepositorioDePreferencias {
  let guardadas: Preferencias = PREFERENCIAS_INICIAIS;
  return {
    carregar: () => guardadas,
    salvar: (preferencias) => {
      guardadas = preferencias;
    },
  };
}

function falharNoTeste(erro: Error): void {
  throw erro;
}
