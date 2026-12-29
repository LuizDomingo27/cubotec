# Cubotec

Cubo mágico com símbolos de tecnologia, contra o relógio, no navegador do computador, do celular e do tablet. Grátis, sem anúncios e sem cadastro.

**Jogar:** <https://cubotec.luiz-elayny.workers.dev>

São 4 níveis, do 2×2 ao 5×5, sempre totalmente embaralhados, e 8 temas à escolha, com 48 símbolos de linguagens, bancos de dados, empresas e IAs. Vários jogadores dividem o mesmo aparelho, cada um com os próprios recordes, e quem quiser entra no ranking online. O jogo pode ser instalado na tela inicial e funciona sem internet.

O jogo não tem ligação com as tecnologias citadas. Os símbolos são desenhos próprios, e os nomes são dos seus donos.

## Rodar

Precisa do Node.js 24. Os testes de tela usam o Google Chrome instalado.

```powershell
npm ci
```

```powershell
npm run dev
```

O ranking precisa do servidor, que roda separado:

```powershell
npm run build
```

```powershell
npm start
```

Para ver no celular, na mesma rede Wi-Fi:

```powershell
npm run dev -- --host
```

## Verificar

| Comando                | O que faz                                                            |
| ---------------------- | -------------------------------------------------------------------- |
| `npm test`             | Testes das regras, dos recordes, da partida e do servidor do ranking |
| `npm run test:telas`   | Joga em tamanho de celular, tablet e computador, sobre o site pronto |
| `npm run typecheck`    | Tipos                                                                |
| `npm run lint`         | Padrões de código                                                    |
| `npm run format:check` | Formatação                                                           |
| `npm run build`        | Gera o site em `dist/`                                               |
| `npm start`            | Abre o site de `dist/` e o ranking no servidor local da Cloudflare   |

Antes de cada commit, o Gitleaks procura senhas e chaves no que vai entrar. Ele precisa estar instalado ou o Docker precisa estar aberto.

No GitHub, a PR da `dev` para a `main` roda tudo isso, mais Semgrep, Gitleaks no histórico, `npm audit` e CodeQL. Esses quatro também rodam toda segunda-feira.

O uso sem internet só funciona no site pronto: rode `npm run build` e depois `npm start`. No `npm run dev`, o site guardado esconderia as mudanças do código.

## Publicar

A publicação é por botão: **Actions → Publicar → Run workflow**, na `main`. Antes da primeira vez, o dono da conta precisa:

1. Na Cloudflare, abrir **Workers & Pages** e escolher o subdomínio `workers.dev` da conta, que faz parte do endereço do jogo.
2. Criar lá uma chave (**Account API tokens**) começando do zero, só com **Workers Scripts: Edit** e só nesta conta. O modelo pronto **Edit Cloudflare Workers** também grava em outros serviços da conta.
3. Criar no GitHub, em **Settings → Environments**, o ambiente `producao`, liberado só para a `main`.
4. Guardar nele os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

O ranking é criado sozinho na primeira publicação, dentro do mesmo projeto da Cloudflare.

## Cuidar do ranking

O ranking guarda o apelido, o melhor tempo de cada nível, as partidas dos últimos 7 dias e o resumo da chave de cada jogador. Não guarda e-mail, endereço de rede nem dado do aparelho.

Uma lista de palavras barra os apelidos ofensivos mais comuns e os que são endereço de site. O que escapar, o dono da conta apaga:

1. Na Cloudflare, abrir **Durable Objects**, o item `cubotec_Ranking` e **Data Studio**.
2. Em **nome**, escrever `geral`.
3. Achar o jogador pelo apelido. Pode haver mais de um com o mesmo, e a data e os tempos dizem qual é.

```sql
SELECT id, apelido, datetime(entrou_em / 1000, 'unixepoch') AS entrou, nivel, tempo / 1000.0 AS segundos
FROM jogadores LEFT JOIN tempos ON jogador = id WHERE apelido = 'apelido aqui';
```

4. Apagar pelo `id` encontrado. Os tempos saem junto.

```sql
DELETE FROM jogadores WHERE id = 'id aqui';
```

O mesmo caminho atende quem limpou os dados do navegador e perdeu a chave, porque sem ela o jogo não consegue mais tirar o apelido do ranking.

Tudo cabe no plano gratuito, até 100 mil pedidos por dia. Passando disso, o ranking para até o dia seguinte, e o resto do jogo continua.

## Pastas

- `src/domain/`: regras do cubo, dos níveis, da partida e dos recordes, sem depender de tela.
- `src/services/`: jogadores, vitórias, preferências e participação no ranking, mesmo quando o aparelho não deixa gravar.
- `src/infrastructure/`: o que depende do navegador: gravação no aparelho, contato com o ranking, sons, instalação e uso sem internet (`trabalhador.js`).
- `src/presentation/`: telas (`niveis/`, `jogo/`, `tempos/`, `ranking/`, `jogadores/`), cubo 3D (`cubo3d/`) e o desenho do cubo nas listas (`desenho/`).
- `src/shared/`: o que o jogo e o servidor usam para ler dados de fora.
- `servidor/`: o ranking online, com as mesmas quatro camadas. Usa as regras de `src/domain/`.
- `scripts/`: o que roda ao gerar o site e antes de cada commit.
- `tests/unit/`, `tests/integration/` e `tests/telas/`: testes automáticos.
- `docs/decisoes.md`: o que foi decidido e por quê.
- `CONTEXT.md`: o significado de cada termo do jogo.
- `regras.md`: como o trabalho é feito.
