import { APARENCIA_COLORIDA } from './aparencias';
import { IconeDesfazer } from './icones';
import { NIVEL_DE_EXEMPLO, usePartida, type Etapa } from './usePartida';

const FALA: Readonly<Record<Etapa, string>> = {
  parado: 'Vamos bagunçar?',
  embaralhando: 'Girando…',
  pronto: 'Puxe uma camada!',
  jogando: 'Puxe o fundo para espiar',
  montado: 'Conseguiu!',
  sem3d: 'O cubo não abriu neste navegador',
};

/** Brinquedo: trilha de níveis, placa de tempo e botões grandes para os polegares. */
export function VisualColorido() {
  const { etapa, tempo, podeDesfazer, palco, comecar, desfazer } = usePartida(APARENCIA_COLORIDA);

  return (
    <main className="tela colorido" data-etapa={etapa}>
      <ol className="colorido-trilha" aria-label={`Nível ${NIVEL_DE_EXEMPLO.numero} de 8`}>
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} data-estado={estadoDoNivel(i + 1)}>
            {i + 1}
          </li>
        ))}
      </ol>

      <div className="palco" ref={palco} />

      <p className="colorido-fala" role="status">
        {FALA[etapa]}
      </p>
      <div className="colorido-botoes">
        <button
          type="button"
          onClick={desfazer}
          disabled={!podeDesfazer}
          aria-label="Desfazer o último giro"
        >
          <IconeDesfazer />
        </button>
        <span className="colorido-tempo">{tempo}</span>
        <button
          type="button"
          className="principal"
          onClick={comecar}
          disabled={etapa === 'embaralhando'}
        >
          {etapa === 'montado' ? 'De novo' : 'Bagunçar'}
        </button>
      </div>
    </main>
  );
}

function estadoDoNivel(numero: number): 'feito' | 'atual' | 'fechado' {
  if (numero < NIVEL_DE_EXEMPLO.numero) return 'feito';
  return numero === NIVEL_DE_EXEMPLO.numero ? 'atual' : 'fechado';
}
