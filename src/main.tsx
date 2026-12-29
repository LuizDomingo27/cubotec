import '@fontsource-variable/martian-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { criarProgressoNoAparelho } from './infrastructure/progressoNoAparelho';
import { App } from './presentation/App';
import './presentation/estilos/base.css';
import { LimiteDeErro } from './presentation/LimiteDeErro';
import { ServicoDeProgresso } from './services/servicoDeProgresso';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('A página está sem o elemento #raiz');

const servico = new ServicoDeProgresso(
  criarProgressoNoAparelho(() => localStorage),
  (erro) => reportError(erro),
);

createRoot(raiz).render(
  <StrictMode>
    <LimiteDeErro>
      <App servico={servico} />
    </LimiteDeErro>
  </StrictMode>,
);
