import type { FormaDeInstalar, Instalacao } from '../services/instalacao';
import { Ouvintes } from '../services/ouvintes';

/** Ainda não está nos tipos do TypeScript: só o Chrome e os derivados dele o disparam. */
interface PedidoDeInstalacao extends Event {
  prompt(): Promise<unknown>;
}

/** Precisa ser criado logo ao abrir a página: o navegador avisa uma vez só. */
export function criarInstalacao(): Instalacao {
  const ouvintes = new Ouvintes();
  let pedido: PedidoDeInstalacao | null = null;
  let forma: FormaDeInstalar = precisaDoMenu() ? 'manual' : 'nenhuma';

  const mudar = (novoPedido: PedidoDeInstalacao | null) => {
    pedido = novoPedido;
    forma = novoPedido ? 'botao' : 'nenhuma';
    ouvintes.avisar();
  };

  addEventListener('beforeinstallprompt', (evento) => {
    if (!ehPedidoDeInstalacao(evento)) return;
    // Sem isto, o Chrome mostra a barra dele por cima do jogo.
    evento.preventDefault();
    mudar(evento);
  });
  addEventListener('appinstalled', () => mudar(null));

  return {
    assinar: ouvintes.assinar,
    ver: () => forma,
    instalar: async () => {
      const aberto = pedido;
      if (!aberto) return;
      // Cada pedido só serve uma vez. Se o jogador recusar, o navegador manda outro depois.
      mudar(null);
      await aberto.prompt();
    },
  };
}

function ehPedidoDeInstalacao(evento: Event): evento is PedidoDeInstalacao {
  return 'prompt' in evento && typeof evento.prompt === 'function';
}

/** No iPhone e no iPad, `standalone` diz se o jogo foi aberto pela tela inicial. */
function precisaDoMenu(): boolean {
  return navigator.maxTouchPoints > 1 && 'standalone' in navigator && !navigator.standalone;
}
