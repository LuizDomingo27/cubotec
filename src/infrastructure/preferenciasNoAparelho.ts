import { buscarTema } from '../domain/temas';
import {
  PREFERENCIAS_INICIAIS,
  type RepositorioDePreferencias,
} from '../services/servicoDePreferencias';
import { criarGaveta, type Armazenamento } from './gavetaDoAparelho';

/** O número no fim é a versão do formato: mudar o formato exige outra chave. */
const CHAVE = 'cubotec:preferencias:1';

export function criarPreferenciasNoAparelho(abrir: () => Armazenamento): RepositorioDePreferencias {
  const gaveta = criarGaveta(abrir, CHAVE);
  return {
    carregar: () => {
      const guardadas = gaveta.ler();
      return {
        mudo: guardadas?.get('mudo') === true,
        dispensouInstalacao: guardadas?.get('dispensouInstalacao') === true,
        tema: buscarTema(guardadas?.get('tema')) ?? PREFERENCIAS_INICIAIS.tema,
      };
    },
    salvar: (preferencias) => gaveta.guardar({ ...preferencias, tema: preferencias.tema.id }),
  };
}
