# Decisões do Cubotec

O que foi decidido e por quê. Os termos estão no [CONTEXT.md](../CONTEXT.md) e o modo de trabalho, no [regras.md](../regras.md), lido antes de cada etapa.

## Regras do jogo

- **Mecânica:** só o cubo mágico. O modo de achar diferenças pode vir depois.
- **Público:** quem gosta de tecnologia e nunca montou um cubo. Grátis, sem anúncios.
- **Cubo montado:** cada face com uma só tecnologia, em qualquer posição. Exigir símbolos em pé deixaria o jogo bem mais difícil. Na vitória, eles se endireitam sozinhos.
- **Embaralhamento:** sorteado a cada partida, sem giros que se anulem. Se fosse fixo, bastaria decorar a solução.
- **Cronômetro:** começa no primeiro giro e pausa ao sair, com o cubo escondido. Não há derrota.
- **Ajuda:** desfazer é livre. A partida com dica libera o próximo nível, mas não vale recorde.
- **Controles:** arrastar sobre o cubo gira a camada; fora dele, muda o ângulo de visão. Atalhos de teclado no computador.
- **Jogadores:** vários apelidos por aparelho, sem senha, com tabela de tempos por nível.

## Níveis

São 8 por tamanho, 32 no total. Tamanho e embaralhamento crescem juntos porque até o 2×2 bem embaralhado trava um iniciante.

| Tamanho | Peças | Giros, níveis 1 a 7   | Mestre |
| ------- | ----- | --------------------- | ------ |
| 2×2     | 8     | 1, 2, 3, 4, 5, 6, 8   | 11     |
| 3×3     | 26    | 1, 2, 3, 4, 6, 8, 12  | 20     |
| 4×4     | 56    | 1, 2, 3, 4, 6, 10, 16 | 40     |
| 5×5     | 98    | 1, 2, 3, 4, 6, 12, 20 | 60     |

O Mestre é opcional: o nível 7 já libera o próximo tamanho.

## Símbolos

São 8 coleções de 6 tecnologias, duas por tema, repetidas em cada tamanho. Os 6 símbolos de uma coleção precisam ser bem diferentes em cor e forma.

- **Linguagens:** Python, JavaScript, TypeScript, Java, C#, C++, Go, Rust, PHP, Ruby, Kotlin, Swift.
- **Bancos:** PostgreSQL, MySQL, SQLite, MongoDB, Redis, Oracle, SQL Server, MariaDB, Neo4j, Cassandra, SQL, GraphQL.
- **Empresas:** Google, Microsoft, Apple, Amazon, Meta, NVIDIA, Intel, IBM, Samsung, AMD, Adobe, Cisco.
- **IA:** Claude, ChatGPT, Gemini, Copilot, Perplexity, Mistral, DeepSeek, Hugging Face, Ollama, Grok, Llama, Midjourney.

**Logo oficial só onde a regra do dono permite**, conferida uma a uma. Nos outros casos, um desenho nosso com o nome, que não imita o logo. Apple e Microsoft proíbem o uso sem licença, e o Google pede autorização. O jogo exibe um aviso de que não tem ligação com as marcas.

## Produto

- **Nome:** Cubotec. A busca na internet não achou outro uso; falta consultar o INPI. "Rubik" é marca registrada e não pode ser usado.
- **Visual:** escuro, com o tempo gigante sobre fundo grafite. Escolhido em protótipo, entre escuro, claro e colorido.
- **Idioma:** só português, com os textos separados do código.
- **Sons:** giro e vitória, vibração onde o aparelho permitir e botão para silenciar.

## Tecnologia

- **TypeScript, React, Vite e Three.js**, com as regras do cubo separadas do desenho 3D, para serem testadas sozinhas.
- **Um site só**, instalável na tela inicial e funcionando sem internet. Lojas de aplicativos ficam para depois.
- **Recordes no aparelho**, sem servidor nem cadastro. Limpar os dados do navegador apaga tudo, então o jogo convida a instalar. Ranking online fica para a versão 2.

## Publicação

- **Código:** repositório público no GitHub.
- **Site:** Cloudflare Workers, só com arquivos do site. A Cloudflare recomenda o Workers, e não o Pages, para projetos novos.
- **Quando publica:** por botão no GitHub, nunca em push. Precisa de uma chave da Cloudflare com permissão mínima, criada e guardada pelo dono da conta.
- **Endereço:** o gratuito, `workers.dev`. Os recordes ficam presos ao endereço: trocar para um domínio próprio depois zera o progresso de todos.

## Verificação

Roda na PR da `dev` para a `main` ou à mão, nunca em push. As verificações de segurança também rodam toda semana.

- **Tipos, linter e testes.**
- **Semgrep**, edição gratuita, sem login.
- **Gitleaks** na PR e também no computador, antes de cada commit. Em repositório público, a PR já é tarde: a chave fica visível assim que a branch é enviada.
- **`npm audit`**, também toda semana, e **Dependabot** semanal.
- **CodeQL**, na PR e toda semana, somado ao Semgrep.

## Entregas

1. **Protótipo visual:** um 2×2 que gira, nas três opções de visual. Só no computador, descartado depois da escolha.
2. **Primeira versão jogável:** 2×2 com 8 níveis e 2 coleções (linguagens e bancos), cronômetro, desfazer, dica, recordes e a esteira de verificação.
3. **Jogo completo:** 3×3 a 5×5, as 8 coleções, vários jogadores, tabela de tempos, sons com vibração, instalação na tela inicial e uso sem internet.
4. **Versão 2:** ranking online.

## Decidido na entrega 2

- **Os 12 símbolos são próprios**, com cores diferentes das oficiais. A [Microsoft](https://www.typescriptlang.org/branding/) não deixa usar o logo do TypeScript no próprio aplicativo, e o [Go](https://go.dev/s/brandbook) exige permissão. Misturar logos com desenhos ficaria desigual.
- **Coleções:** linguagens com JavaScript, TypeScript, Python, Java, C# e Go; bancos com PostgreSQL, GraphQL, MySQL, SQL, MongoDB e Redis. Os níveis ímpares usam linguagens, e os pares, bancos.
- **A dica volta pelo caminho já feito**, encurtado, em vez de procurar a solução mais curta. A busca é inviável do 3×3 em diante.
- **O tempo só volta a zero depois de um esbarrão:** menos de 1 segundo com a camada na mão, sem nenhum giro feito. Senão, bastaria estudar o cubo segurando a camada ou desfazendo o primeiro giro.
- **A pausa vale para quem troca de aba ou de aplicativo.** Voltar à lista de níveis encerra a partida, e a próxima começa com outro embaralhamento.
- **Os testes de tela usam o servidor local da Cloudflare**, para valer com os mesmos cabeçalhos de segurança do site publicado.
- **Ações do GitHub fixadas por versão (`@v7`)**, e não por SHA. O Semgrep pede SHA, e essa regra dele foi desligada.

## Pendente

- **Versão do Node:** o projeto usa a 24, instalada na máquina. A versão de longo prazo ativa passou a ser a 26.
- **INPI:** consultar se "Cubotec" está livre.
- **Celular de verdade:** os testes simulam o toque. Falta jogar em um Android e em um iPhone.
