import { Component, type ReactNode } from 'react';
import { TEXTOS } from './textos';

interface Propriedades {
  readonly children: ReactNode;
}

interface Estado {
  readonly quebrou: boolean;
}

/** Mostra uma saída quando uma tela quebra. O React já registra o erro no console. */
export class LimiteDeErro extends Component<Propriedades, Estado> {
  override state: Estado = { quebrou: false };

  static getDerivedStateFromError(): Estado {
    return { quebrou: true };
  }

  override render(): ReactNode {
    if (!this.state.quebrou) return this.props.children;
    return (
      <main className="tela-de-erro" role="alert">
        <h1>{TEXTOS.erro.titulo}</h1>
        <p>{TEXTOS.erro.explicacao}</p>
        <button type="button" className="botao principal" onClick={() => location.reload()}>
          {TEXTOS.erro.recarregar}
        </button>
      </main>
    );
  }
}
