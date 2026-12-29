import { APARENCIA_ESCURA } from './aparencias';
import { IconeDesfazer, IconeEmbaralhar } from './icones';
import { NIVEL_DE_EXEMPLO, usePartida, type Etapa } from './usePartida';

const AVISO: Readonly<Record<Etapa, string>> = {
  parado: 'Embaralhe para começar',
  embaralhando: 'Embaralhando',
  pronto: 'Arraste uma camada. O tempo começa no primeiro giro',
  jogando: 'Arraste fora do cubo para ver os outros lados',
  montado: 'Montado. Nível 4 liberado',
  sem3d: 'Este navegador não conseguiu abrir o cubo 3D',
};

/** Instrumento de medição: o tempo domina a tela e o cubo flutua acima dele. */
export function VisualEscuro() {
  const { etapa, tempo, giros, podeDesfazer, palco, comecar, desfazer } =
    usePartida(APARENCIA_ESCURA);

  return (
    <main className="tela escuro" data-etapa={etapa}>
      <header className="escuro-topo">
        <span className="escuro-marca">Cubotec</span>
        <ol className="escuro-regua" aria-label={`Nível ${NIVEL_DE_EXEMPLO.numero} de 8`}>
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} data-estado={estadoDoNivel(i + 1)} />
          ))}
        </ol>
        <span className="escuro-nivel">2×2 / N{NIVEL_DE_EXEMPLO.numero}</span>
      </header>

      <div className="palco" ref={palco} />

      <section className="escuro-painel">
        <p className="escuro-aviso" role="status">
          {AVISO[etapa]}
        </p>
        <p className="escuro-tempo">{tempo}</p>
        <div className="escuro-rodape">
          <dl>
            <div>
              <dt>Giros</dt>
              <dd>{giros}</dd>
            </div>
            <div>
              <dt>Recorde</dt>
              <dd>0:09,4</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={desfazer}
            disabled={!podeDesfazer}
            aria-label="Desfazer o último giro"
          >
            <IconeDesfazer />
          </button>
          <button
            type="button"
            className="principal"
            onClick={comecar}
            disabled={etapa === 'embaralhando'}
          >
            <IconeEmbaralhar />
            Embaralhar
          </button>
        </div>
      </section>
    </main>
  );
}

function estadoDoNivel(numero: number): 'feito' | 'atual' | 'fechado' {
  if (numero < NIVEL_DE_EXEMPLO.numero) return 'feito';
  return numero === NIVEL_DE_EXEMPLO.numero ? 'atual' : 'fechado';
}
