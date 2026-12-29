/*
 * PROTÓTIPO DESCARTÁVEL. Pergunta: qual destes visuais combina com o Cubotec?
 * Três telas de jogo, trocadas por ?visual=escuro|claro|colorido. Depois da
 * escolha, a vencedora é reescrita no app e esta pasta sai.
 */
import '@fontsource-variable/fredoka';
import '@fontsource-variable/martian-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PrototipoVisual } from './PrototipoVisual';
import './estilos.css';

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('A página do protótipo está sem o elemento #raiz');

createRoot(raiz).render(
  <StrictMode>
    <PrototipoVisual />
  </StrictMode>,
);
