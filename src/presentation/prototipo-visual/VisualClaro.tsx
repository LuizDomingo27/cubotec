import { APARENCIA_CLARA } from './aparencias';
import { IconeDesfazer } from './icones';
import { NIVEL_DE_EXEMPLO, usePartida, type Etapa } from './usePartida';

const TITULO: Readonly<Record<Etapa, string>> = {
  parado: `Nível ${NIVEL_DE_EXEMPLO.numero}`,
  embaralhando: `Nível ${NIVEL_DE_EXEMPLO.numero}`,
  pronto: 'Sua vez',
  jogando: 'Sua vez',
  montado: 'Montado!',
  sem3d: 'Cubo indisponível',
};

const DETALHE: Readonly<Record<Etapa, string>> = {
  parado: `${NIVEL_DE_EXEMPLO.tema}, a ${NIVEL_DE_EXEMPLO.giros} giros de ficar pronto`,
  embaralhando: 'Observe as camadas girando',
  pronto: 'Arraste uma camada para girar',
  jogando: 'Arraste o fundo para ver os outros lados',
  montado: 'O nível 4 está liberado',
  sem3d: 'Este navegador não conseguiu abrir o 3D',
};

/** Vitrine de produto: o cubo no centro, título grande e uma barra flutuante. */
export function VisualClaro() {
  const { etapa, tempo, podeDesfazer, palco, comecar, desfazer } = usePartida(APARENCIA_CLARA);
  const emJogo = etapa === 'pronto' || etapa === 'jogando';

  return (
    <main className="tela claro" data-etapa={etapa}>
      <header className="claro-topo" role="status">
        <h1 key={TITULO[etapa]}>{TITULO[etapa]}</h1>
        <p key={DETALHE[etapa]}>{DETALHE[etapa]}</p>
      </header>

      <div className="palco" ref={palco} />

      <div className="claro-barra">
        <button
          type="button"
          onClick={desfazer}
          disabled={!podeDesfazer}
          aria-label="Desfazer o último giro"
        >
          <IconeDesfazer />
        </button>
        <span className="claro-tempo">{tempo}</span>
        <button
          type="button"
          className={emJogo ? undefined : 'principal'}
          onClick={comecar}
          disabled={etapa === 'embaralhando'}
        >
          {ROTULO[etapa]}
        </button>
      </div>
    </main>
  );
}

const ROTULO: Readonly<Record<Etapa, string>> = {
  parado: 'Começar',
  embaralhando: 'Começar',
  pronto: 'Reiniciar',
  jogando: 'Reiniciar',
  montado: 'De novo',
  sem3d: 'Começar',
};
