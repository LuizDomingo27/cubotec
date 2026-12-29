# Cubotec

Cubo mágico com símbolos de tecnologia, contra o relógio, no navegador do computador, do celular e do tablet. Grátis, sem anúncios e sem cadastro.

**Jogar:** <https://cubotec.luiz-elayny.workers.dev>

São 4 níveis, do 2×2 ao 5×5, sempre totalmente embaralhados, e 8 temas à escolha, com 48 símbolos de linguagens, bancos de dados, empresas e IAs. Vários jogadores dividem o mesmo aparelho, cada um com os próprios recordes. O jogo pode ser instalado na tela inicial e funciona sem internet.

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
| `npm test`             | Testes das regras, dos jogadores, dos recordes e da partida          |
| `npm run test:telas`   | Joga em tamanho de celular, tablet e computador, sobre o site pronto |
| `npm run typecheck`    | Tipos                                                                |
| `npm run lint`         | Padrões de código                                                    |
| `npm run format:check` | Formatação                                                           |
| `npm run build`        | Gera o site em `dist/`                                               |
| `npm start`            | Abre o site de `dist/` no servidor local da Cloudflare               |

Antes de cada commit, o Gitleaks procura senhas e chaves no que vai entrar. Ele precisa estar instalado ou o Docker precisa estar aberto.

No GitHub, a PR da `dev` para a `main` roda tudo isso, mais Semgrep, Gitleaks no histórico, `npm audit` e CodeQL. Esses quatro também rodam toda segunda-feira.

O uso sem internet só funciona no site pronto: rode `npm run build` e depois `npm start`. No `npm run dev`, o site guardado esconderia as mudanças do código.

## Publicar

A publicação é por botão: **Actions → Publicar → Run workflow**, na `main`. Antes da primeira vez, o dono da conta precisa:

1. Na Cloudflare, abrir **Workers & Pages** e escolher o subdomínio `workers.dev` da conta, que faz parte do endereço do jogo.
2. Criar lá uma chave (**Account API tokens**) começando do zero, só com **Workers Scripts: Edit** e só nesta conta. O modelo pronto **Edit Cloudflare Workers** também grava em outros serviços da conta.
3. Criar no GitHub, em **Settings → Environments**, o ambiente `producao`, liberado só para a `main`.
4. Guardar nele os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

## Pastas

- `src/domain/`: regras do cubo, dos níveis, da partida e dos recordes, sem depender de tela.
- `src/services/`: jogadores, vitórias e preferências, mesmo quando o aparelho não deixa gravar.
- `src/infrastructure/`: o que depende do navegador: gravação no aparelho, sons, instalação e uso sem internet (`trabalhador.js`).
- `src/presentation/`: telas (`niveis/`, `jogo/`, `tempos/`, `jogadores/`), cubo 3D (`cubo3d/`) e o desenho do cubo nas listas (`desenho/`).
- `scripts/`: o que roda ao gerar o site e antes de cada commit.
- `tests/unit/` e `tests/telas/`: testes automáticos.
- `docs/decisoes.md`: o que foi decidido e por quê.
- `CONTEXT.md`: o significado de cada termo do jogo.
- `regras.md`: como o trabalho é feito.
