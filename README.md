# Cubotec

Cubo mágico com símbolos de tecnologia, contra o relógio, no navegador do computador, do celular e do tablet. Grátis, sem anúncios e sem cadastro.

Esta é a primeira versão jogável: cubo 2×2, 8 níveis, símbolos de linguagens e de bancos de dados, cronômetro, desfazer, dica e recordes guardados no aparelho.

O jogo não tem ligação com as tecnologias citadas. Os símbolos são desenhos próprios, e os nomes são dos seus donos.

## Rodar

Precisa do Node.js 24. Os testes de tela usam o Google Chrome instalado.

```powershell
npm ci
```

```powershell
npm run dev
```

Para ver no celular, na mesma rede Wi-Fi:

```powershell
npm run dev -- --host
```

## Verificar

| Comando                | O que faz                                                            |
| ---------------------- | -------------------------------------------------------------------- |
| `npm test`             | Testes das regras, dos recordes e do controle da partida             |
| `npm run test:telas`   | Joga em tamanho de celular, tablet e computador, sobre o site pronto |
| `npm run typecheck`    | Tipos                                                                |
| `npm run lint`         | Padrões de código                                                    |
| `npm run format:check` | Formatação                                                           |
| `npm run build`        | Gera o site em `dist/`                                               |
| `npm start`            | Abre o site de `dist/` no servidor local da Cloudflare               |

Antes de cada commit, o Gitleaks procura senhas e chaves no que vai entrar. Ele precisa estar instalado ou o Docker precisa estar aberto.

No GitHub, a PR da `dev` para a `main` roda tudo isso, mais Semgrep, Gitleaks no histórico, `npm audit` e CodeQL. Esses quatro também rodam toda segunda-feira.

## Publicar

A publicação é por botão: **Actions → Publicar → Run workflow**, na `main`. Antes da primeira vez, o dono da conta precisa:

1. Na Cloudflare, abrir **Workers & Pages** e escolher o subdomínio `workers.dev` da conta, que faz parte do endereço do jogo.
2. Criar lá uma chave com permissão só de editar Workers.
3. Criar no GitHub, em **Settings → Environments**, o ambiente `producao`, liberado só para a `main`.
4. Guardar nele os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

## Pastas

- `src/domain/`: regras do cubo, dos níveis, da partida e dos recordes, sem depender de tela.
- `src/services/`: guarda as vitórias, mesmo quando o aparelho não deixa gravar.
- `src/infrastructure/`: leitura e gravação no aparelho.
- `src/presentation/`: telas (`niveis/`, `jogo/`) e cubo 3D (`cubo3d/`).
- `tests/unit/` e `tests/telas/`: testes automáticos.
- `docs/decisoes.md`: o que foi decidido e por quê.
- `CONTEXT.md`: o significado de cada termo do jogo.
- `regras.md`: como o trabalho é feito.
