import { useId, useState, type ReactNode, type SyntheticEvent } from 'react';
import { MAIOR_APELIDO } from '../../domain/jogadores';
import type { RecusaDeJogador } from '../../services/servicoDeJogadores';
import { TEXTOS } from '../textos';

interface Propriedades {
  readonly rotulo: string;
  readonly acao: string;
  readonly inicial?: string;
  readonly focar?: boolean;
  /** Devolve o motivo se o apelido não servir. */
  readonly aoEnviar: (apelido: string) => RecusaDeJogador | null;
}

export function FormularioDeApelido(propriedades: Propriedades): ReactNode {
  const { rotulo, acao, inicial = '', focar = false, aoEnviar } = propriedades;
  const id = useId();
  const [apelido, setApelido] = useState(inicial);
  const [recusa, setRecusa] = useState<RecusaDeJogador | null>(null);

  const enviar = (evento: SyntheticEvent) => {
    evento.preventDefault();
    setRecusa(aoEnviar(apelido));
  };

  return (
    <form className="formulario-de-apelido" onSubmit={enviar} noValidate>
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        value={apelido}
        maxLength={MAIOR_APELIDO}
        placeholder={TEXTOS.jogadores.apelido}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="done"
        autoFocus={focar}
        aria-invalid={recusa !== null}
        aria-describedby={`${id}-recusa`}
        onChange={(evento) => {
          setApelido(evento.target.value);
          setRecusa(null);
        }}
      />
      <button type="submit" className="botao">
        {acao}
      </button>
      <p id={`${id}-recusa`} className="recusa" role="alert">
        {recusa && TEXTOS.jogadores.recusas[recusa]}
      </p>
    </form>
  );
}
