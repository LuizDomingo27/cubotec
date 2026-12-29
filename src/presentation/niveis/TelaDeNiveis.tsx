import type { ReactNode } from 'react';
import { NIVEIS, type Nivel } from '../../domain/niveis';
import { estaLiberado, nivelSugerido, type Progresso } from '../../domain/progresso';
import { formatarTempo } from '../formatarTempo';
import { enderecoDoNivel } from '../rota';
import { TEXTOS } from '../textos';
import './niveis.css';

interface Propriedades {
  readonly progresso: Progresso;
  readonly guardando: boolean;
}

export function TelaDeNiveis({ progresso, guardando }: Propriedades): ReactNode {
  const sugerido = nivelSugerido(progresso);
  return (
    <main className="tela-niveis">
      <header className="topo">
        <h1 className="marca">{TEXTOS.jogo}</h1>
        <span className="apagado">{TEXTOS.niveis.cubo}</span>
      </header>

      <section className="placar">
        <p className="apagado">{TEXTOS.niveis.montados}</p>
        <p className="visor">
          {progresso.size}/{NIVEIS.length}
        </p>
        {!guardando && (
          <p className="alerta" role="status">
            {TEXTOS.niveis.semGuardar}
          </p>
        )}
        <a className="botao principal" href={enderecoDoNivel(sugerido)}>
          {TEXTOS.niveis.jogar(sugerido)}
        </a>
      </section>

      <ol className="lista-de-niveis" aria-label={TEXTOS.niveis.lista}>
        {NIVEIS.map((nivel) => (
          <li key={nivel.id} data-estado={estadoDoNivel(progresso, nivel, sugerido)}>
            <LinhaDoNivel nivel={nivel} progresso={progresso} />
          </li>
        ))}
      </ol>

      <p className="sem-ligacao">{TEXTOS.semLigacao}</p>
    </main>
  );
}

interface PropriedadesDaLinha {
  readonly nivel: Nivel;
  readonly progresso: Progresso;
}

function LinhaDoNivel({ nivel, progresso }: PropriedadesDaLinha) {
  const conteudo = (
    <>
      <span className="numero">{TEXTOS.niveis.numero(nivel)}</span>
      <span className="descricao">{TEXTOS.niveis.descricao(nivel)}</span>
      <span className="tempo">{tempoDaLinha(nivel, progresso)}</span>
    </>
  );
  if (!estaLiberado(progresso, nivel)) return <div className="linha">{conteudo}</div>;
  return (
    <a className="linha" href={enderecoDoNivel(nivel)}>
      {conteudo}
    </a>
  );
}

function tempoDaLinha(nivel: Nivel, progresso: Progresso): string {
  if (!estaLiberado(progresso, nivel)) return TEXTOS.niveis.fechado;
  const recorde = progresso.get(nivel.id);
  if (recorde === undefined) return TEXTOS.niveis.aberto;
  return recorde === null ? TEXTOS.niveis.comDica : formatarTempo(recorde);
}

function estadoDoNivel(progresso: Progresso, nivel: Nivel, sugerido: Nivel) {
  if (nivel === sugerido) return 'atual';
  return progresso.has(nivel.id) ? 'feito' : 'fechado';
}
