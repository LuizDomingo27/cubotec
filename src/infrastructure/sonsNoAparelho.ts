import type { Sons } from '../services/sons';

/** Um som que esperou mais do que isto para sair já perdeu o gesto que o causou. */
const ATRASO_MAXIMO_MS = 150;
const VOLUME = 0.8;
/** Quase nada: um som em volume zero não pode usar a queda exponencial. */
const SILENCIO = 0.0001;

const VIBRAR_ENCAIXE_MS = 12;
const VIBRAR_VITORIA_MS = [20, 70, 20, 70, 40];

/** Os dois estalos do plástico, quase juntos. Atrasos e durações em segundos. */
const ESTALOS = [
  { atraso: 0, volume: 0.5 },
  { atraso: 0.016, volume: 0.28 },
];
const DURACAO_DO_ESTALO = 0.035;
const DURACAO_DO_CHIADO = 0.1;
/** A faixa do chiado que soa como plástico, em hertz. */
const FAIXA_DO_ESTALO = { frequencia: 2_100, estreiteza: 1.1 };
/** O peso da batida: um tom grave que cai, em hertz. */
const CORPO = { de: 210, ate: 110, queda: 0.05, volume: 0.35, duracao: 0.07 };
/** Cada batida sai até 6% mais grave ou mais aguda, como em um cubo de verdade. */
const VARIACAO_DO_TOM = 0.06;

const VOLUME_DA_NOTA = 0.22;
/** Dó, mi, sol, dó: cada nota com o início e a duração em segundos. */
const NOTAS_DA_VITORIA = [
  { frequencia: 523.25, inicio: 0, duracao: 0.5 },
  { frequencia: 659.25, inicio: 0.08, duracao: 0.5 },
  { frequencia: 783.99, inicio: 0.16, duracao: 0.55 },
  { frequencia: 1046.5, inicio: 0.27, duracao: 0.9 },
];

/** Os sons são feitos na hora, sem arquivos de áudio, com o Web Audio. */
export function criarSons(estaMudo: () => boolean): Sons {
  let mesa: MesaDeSom | null = null;
  const abrirMesa = () => (mesa ??= new MesaDeSom());

  // O navegador só libera o som dentro de um gesto, e o giro termina depois dele.
  const acordar = () => {
    if (!estaMudo()) tentar(() => abrirMesa().acordar());
  };
  for (const gesto of ['pointerup', 'click', 'keydown']) addEventListener(gesto, acordar);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mesa) tentar(() => mesa?.dormir());
  });

  const tocar = (som: (mesa: MesaDeSom) => void, vibracao: VibratePattern) => {
    if (estaMudo()) return;
    // O iPhone não tem vibração na web.
    navigator.vibrate?.(vibracao);
    tentar(() => abrirMesa().tocar(som));
  };
  return {
    encaixe: () => tocar(tocarEncaixe, VIBRAR_ENCAIXE_MS),
    vitoria: () => tocar(tocarVitoria, VIBRAR_VITORIA_MS),
  };
}

/** Sem som o jogo continua inteiro: a falha é registrada e não chega à tela. */
function tentar(acao: () => Promise<void> | undefined): void {
  try {
    acao()?.catch(reportError);
  } catch (erro) {
    reportError(erro);
  }
}

class MesaDeSom {
  readonly contexto = new AudioContext({ latencyHint: 'interactive' });
  readonly saida = new GainNode(this.contexto, { gain: VOLUME });
  readonly ruido = criarRuido(this.contexto);

  constructor() {
    this.saida.connect(this.contexto.destination);
  }

  async acordar(): Promise<void> {
    if (this.contexto.state !== 'running') await this.contexto.resume();
  }

  /** Um contexto acordado gasta bateria mesmo em silêncio. */
  async dormir(): Promise<void> {
    if (this.contexto.state === 'running') await this.contexto.suspend();
  }

  async tocar(som: (mesa: MesaDeSom) => void): Promise<void> {
    const pedido = performance.now();
    await this.acordar();
    if (performance.now() - pedido < ATRASO_MAXIMO_MS) som(this);
  }
}

/** Peça de plástico batendo na vizinha. */
function tocarEncaixe(mesa: MesaDeSom): void {
  const { contexto, ruido } = mesa;
  const agora = contexto.currentTime;
  const tom = 1 + (Math.random() * 2 - 1) * VARIACAO_DO_TOM;
  for (const { atraso, volume } of ESTALOS) {
    const quando = agora + atraso;
    const estalo = new AudioBufferSourceNode(contexto, { buffer: ruido, playbackRate: tom });
    const faixa = new BiquadFilterNode(contexto, {
      type: 'bandpass',
      frequency: FAIXA_DO_ESTALO.frequencia * tom,
      Q: FAIXA_DO_ESTALO.estreiteza,
    });
    estalo.connect(faixa).connect(queda(mesa, quando, volume, DURACAO_DO_ESTALO));
    estalo.start(quando);
  }
  const corpo = new OscillatorNode(contexto, { type: 'sine', frequency: CORPO.de * tom });
  corpo.frequency.exponentialRampToValueAtTime(CORPO.ate * tom, agora + CORPO.queda);
  corpo.connect(queda(mesa, agora, CORPO.volume, CORPO.duracao));
  corpo.start(agora);
  corpo.stop(agora + CORPO.duracao);
}

function tocarVitoria(mesa: MesaDeSom): void {
  const agora = mesa.contexto.currentTime;
  for (const { frequencia, inicio, duracao } of NOTAS_DA_VITORIA) {
    const quando = agora + inicio;
    const nota = new OscillatorNode(mesa.contexto, { type: 'triangle', frequency: frequencia });
    nota.connect(queda(mesa, quando, VOLUME_DA_NOTA, duracao));
    nota.start(quando);
    nota.stop(quando + duracao);
  }
}

/** Volume que entra na hora e some como uma batida, já ligado à saída. */
function queda(
  { contexto, saida }: MesaDeSom,
  quando: number,
  volume: number,
  duracao: number,
): GainNode {
  const ganho = new GainNode(contexto, { gain: 0 });
  ganho.gain.setValueAtTime(volume, quando);
  ganho.gain.exponentialRampToValueAtTime(SILENCIO, quando + duracao);
  ganho.connect(saida);
  return ganho;
}

/** O chiado é reaproveitado em todas as batidas. */
function criarRuido(contexto: AudioContext): AudioBuffer {
  const amostras = Math.floor(contexto.sampleRate * DURACAO_DO_CHIADO);
  const ruido = contexto.createBuffer(1, amostras, contexto.sampleRate);
  const canal = ruido.getChannelData(0);
  for (let i = 0; i < amostras; i++) canal[i] = Math.random() * 2 - 1;
  return ruido;
}
