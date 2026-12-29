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

O tamanho do cubo é o nível. São 4, e montar um abre o próximo.

| Nível | Cubo | Peças | Giros do embaralhamento |
| ----- | ---- | ----- | ----------------------- |
| 1     | 2×2  | 8     | 11                      |
| 2     | 3×3  | 26    | 20                      |
| 3     | 4×4  | 56    | 40                      |
| 4     | 5×5  | 98    | 60                      |

Todo cubo vem totalmente embaralhado. Quem nunca montou um pode ir de dica em dica: a partida com dica também abre o próximo nível.

## Símbolos

São 8 temas de 6 tecnologias, dois de cada família abaixo. O tema é uma escolha só, para todos os níveis e jogadores do aparelho. Os 6 símbolos de um tema precisam ser bem diferentes em cor e forma.

- **Linguagens:** Python, JavaScript, TypeScript, Java, C#, C++, Go, Rust, PHP, Ruby, Kotlin, Swift.
- **Bancos:** PostgreSQL, MySQL, SQLite, MongoDB, Redis, Oracle, SQL Server, MariaDB, Neo4j, Cassandra, SQL, GraphQL.
- **Empresas:** Google, Microsoft, Apple, Amazon, Meta, NVIDIA, Intel, IBM, Samsung, AMD, Adobe, Cisco.
- **IA:** Claude, ChatGPT, Gemini, Copilot, Perplexity, Mistral, DeepSeek, Hugging Face, Ollama, Grok, Llama, Midjourney.

**Logo oficial só onde a regra do dono permite**, conferida uma a uma. Nos outros casos, um desenho nosso com o nome, que não imita o logo. Apple e Microsoft proíbem o uso sem licença, e o Google pede autorização. O jogo exibe um aviso de que não tem ligação com as marcas.

## Produto

- **Nome:** Cubotec. A busca na internet não achou outro uso; falta consultar o INPI. "Rubik" é marca registrada e não pode ser usado.
- **Visual:** escuro, escolhido em protótipo entre escuro, claro e colorido. As telas foram redesenhadas na versão 0.3.0, abaixo.
- **Idioma:** só português, com os textos separados do código.
- **Sons:** giro e vitória, vibração onde o aparelho permitir e botão para silenciar.

## Tecnologia

- **TypeScript, React, Vite e Three.js**, com as regras do cubo separadas do desenho 3D, para serem testadas sozinhas.
- **Um site só**, instalável na tela inicial e funcionando sem internet. Lojas de aplicativos ficam para depois.
- **Recordes no aparelho**, sem cadastro. Limpar os dados do navegador apaga tudo, então o jogo convida a instalar. O servidor só existe para o ranking: sem ele, o jogo funciona inteiro.

## Publicação

- **Código:** repositório público no GitHub.
- **Site:** Cloudflare Workers, com os arquivos do site e o ranking. A Cloudflare recomenda o Workers, e não o Pages, para projetos novos.
- **Quando publica:** por botão no GitHub, nunca em push. Precisa de uma chave da Cloudflare com permissão mínima, criada e guardada pelo dono da conta. A atual vence em 28/12/2027: o site continua no ar, mas publicar exige outra.
- **Endereço:** o gratuito, <https://cubotec.luiz-elayny.workers.dev>, no ar desde 28/12/2026. Os recordes ficam presos ao endereço: trocar para um domínio próprio depois zera o progresso de todos.

## Verificação

Roda na PR da `dev` para a `main` ou à mão, nunca em push. As verificações de segurança também rodam toda semana.

- **Tipos, linter e testes.**
- **Semgrep**, edição gratuita, sem login.
- **Gitleaks** na PR e também no computador, antes de cada commit. Em repositório público, a PR já é tarde: a chave fica visível assim que a branch é enviada.
- **`npm audit`**, também toda semana, e **Dependabot** semanal.
- **CodeQL**, na PR e toda semana, somado ao Semgrep.

## Entregas

1. **Protótipo visual:** um 2×2 que gira, nas três opções de visual. Só no computador, descartado depois da escolha.
2. **Primeira versão jogável:** 2×2 com linguagens e bancos, cronômetro, desfazer, dica, recordes e a esteira de verificação.
3. **Jogo completo:** 3×3 a 5×5, os 8 temas, vários jogadores, tabela de tempos, sons com vibração, instalação na tela inicial e uso sem internet.
4. **Ranking online:** publicado junto com os níveis por tamanho, na versão 0.3.0.

## Decidido na entrega 2

- **Os 12 símbolos são próprios**, com cores diferentes das oficiais. A [Microsoft](https://www.typescriptlang.org/branding/) não deixa usar o logo do TypeScript no próprio aplicativo, e o [Go](https://go.dev/s/brandbook) exige permissão. Misturar logos com desenhos ficaria desigual.
- **Primeiros temas:** linguagens com JavaScript, TypeScript, Python, Java, C# e Go; bancos com PostgreSQL, GraphQL, MySQL, SQL, MongoDB e Redis.
- **A dica volta pelo caminho já feito**, encurtado, em vez de procurar a solução mais curta. A busca é inviável do 3×3 em diante.
- **O tempo só volta a zero depois de um esbarrão:** menos de 1 segundo com a camada na mão, sem nenhum giro feito. Senão, bastaria estudar o cubo segurando a camada ou desfazendo o primeiro giro.
- **A pausa vale para quem troca de aba ou de aplicativo.** Voltar à lista de níveis encerra a partida, e a próxima começa com outro embaralhamento.
- **Os testes de tela usam o servidor local da Cloudflare**, para valer com os mesmos cabeçalhos de segurança do site publicado.
- **Ações do GitHub fixadas por versão (`@v7`)**, e não por SHA. O Semgrep pede SHA, e essa regra dele foi desligada.

## Decidido na entrega 3

- **Os 48 símbolos são próprios.** Conferir a regra de 48 donos para aproveitar poucos logos deixaria o jogo desigual e o risco maior.
- **Centros girados não atrapalham.** Do 3×3 em diante, um centro pode terminar virado ou trocado com outro da mesma face, e o cubo está montado do mesmo jeito. Na vitória, cada um se endireita no próprio lugar.
- **Teclado:** a letra gira a camada de fora, e um número antes dela, a de dentro (`2` e `E` gira a segunda da esquerda).
- **Até 10 jogadores por aparelho**, com apelido de até 16 letras.
- **Sons feitos na hora pelo navegador**, sem arquivos de áudio. O iPhone não oferece vibração para sites.
- **O convite para instalar espera o primeiro nível montado.** No iPhone, o jogo instalado tem gravação separada da do Safari e [começa do zero](https://bugs.webkit.org/show_bug.cgi?id=181849): o convite avisa isso. Ele aparece no Chrome e derivados, com um botão, e no iPhone, com o passo a passo. Quem recusa não o vê de novo.
- **Sem internet, sem biblioteca:** o arquivo que guarda o site no aparelho (`trabalhador.js`) tem poucas linhas e é nosso. É o único em JavaScript, porque o navegador o lê direto, fora do pacote do jogo. Uma versão nova só assume quando todas as abas da antiga fecham, para uma partida aberta nunca ficar sem os arquivos dela.
- **Peças iguais são desenhadas de uma vez.** No 5×5, isso derrubou de 249 para 8 os desenhos por quadro, e de 9,2 para 2,2 ms o trabalho do processador em cada quadro, medido com ele 4 vezes mais lento.
- **Em aparelho lento, a animação segue o relógio.** Ela perde quadros, mas não fica em câmera lenta, que custaria tempo de partida ao jogador.
- **Os testes de tela rodam em três partes no GitHub.** Sem placa de vídeo, o cubo é lento, e uma parte só passaria perto do limite de 20 minutos.

## Decidido na versão 0.3.0

- **O tamanho do cubo é o nível.** Antes eram 32 níveis, 8 por tamanho, e a dificuldade vinha da quantidade de giros. O primeiro tinha um giro só, e não era desafio nenhum.
- **O tema virou escolha do jogador.** Antes o número do nível decidia o tema.
- **Os recordes recomeçam.** Os antigos são de cubos com poucos giros, e a comparação seria injusta. Eles continuam gravados no aparelho, sem uso, até o jogador ser removido. Jogadores e preferências ficam.
- **O cubo abre já embaralhado**, sem animação. Antes ele aparecia montado e se embaralhava na frente do jogador, o que entregava a solução. Ao reiniciar, um aviso diz que o cubo é outro, porque a troca sem animação pode passar despercebida.
- **Tudo alinhado em uma coluna central:** 1240 px nas listas, além da navegação ao lado, e 1440 px no jogo. No visual anterior, os componentes ficavam nos cantos e sobrava um vazio no meio das telas largas.
- **O cubo é a ilustração.** Cada nível mostra o próprio cubo no tema escolhido, embaralhado e, depois da vitória, montado. É um desenho em SVG feito com as regras do jogo, sem arquivo de imagem, e nunca muda. Não é o embaralhamento da partida, que continua sorteado.
- **Quadro ao lado, conteúdo no meio:** a partir de 1000 px, o que importa agora (o nível escolhido, quem está jogando, a situação no ranking) fica parado à esquerda, e a lista rola à direita. Em telas menores, o quadro vem em cima, e escolher um nível traz o botão de jogar de volta à vista. O resumo do jogador só aparece no computador, porque no celular repetiria a lista.
- **Cartões com relevo, sem linha em volta:** os de nível, de tempos e de jogadores são uma moldura com um miolo mais claro dentro. Botões são cápsulas ou discos.
- **Navegação em uma cápsula que flutua:** embaixo no celular e no tablet em pé, e ao lado do conteúdo no computador e com o aparelho deitado, onde embaixo ela cobriria o botão de jogar. No computador, os nomes aparecem ao passar o mouse ou com o teclado. Onde não há mouse, estão sempre escritos. No jogo ela some, para sobrar espaço para o cubo.
- **Uma cor de destaque, o amarelo:** marca onde o jogador está, o que fazer agora e o que acabou de dar certo. Fora do cubo, as outras cores só aparecem no ✓ de nível montado, em verde, no que apaga ou deu errado, em vermelho, e na inicial de cada jogador.
- **Letra Onest**, livre e servida pelo próprio site. A Martian Mono, de largura fixa, deixava os textos com cara de terminal. As telas esperam por ela até 1,5 segundo: quando chegava depois, os botões saíam do lugar e um toque podia se perder.

## Decidido na entrega 4

- **Só aparece no ranking quem pedir**, um jogador de cada vez. Sair apaga o apelido e os tempos do servidor. Sem internet na hora, a saída fica anotada e termina quando o jogo abrir conectado. Remover o jogador do aparelho também tira do ranking.
- **O servidor sorteia o cubo e refaz os giros.** Um tempo só entra se os giros montam aquele cubo, se couberam no tempo decorrido e se não são o embaralhamento de trás para a frente. Isso barra quem só inventa um tempo, e não quem entende de programação: ele ainda pode achar ou disfarçar a solução com um programa e descontar pausas que não fez. Impedir isso exigiria contas e gravação das partidas, demais para um jogo casual.
- **A partida do ranking começa com internet.** Se o servidor não responder em 3 segundos, o jogo abre com um cubo do aparelho e avisa que o tempo fica só ali. A vitória é enviada na hora: se a internet cair no fim, dá para reenviar só enquanto a tela da vitória está aberta. Os recordes antigos não entram, porque ninguém os conferiu.
- **Sem conta nem senha:** ao entrar, o aparelho recebe uma chave sorteada, e o servidor guarda só o resumo dela. Quem limpa os dados do navegador perde a chave, e aí só o dono do jogo tira o apelido de lá.
- **Apelidos podem se repetir**, porque não há conta para reservar um. A linha de quem está jogando vem marcada.
- **Uma lista de palavras barra apelidos ofensivos** e endereços de site, e o dono apaga o que escapar. A lista é curta para não barrar nomes de verdade. Se alguém no ranking muda para um apelido recusado, o ranking continua mostrando o anterior.
- **Durable Object com SQLite, e não o banco D1.** Está no plano gratuito, refaz a partida sem o limite de 10 ms do Worker e não pede outra permissão na chave de publicar.
- **Limite de 120 pedidos por minuto por rede**, para ninguém encher o ranking sozinho. Quem insistir por horas ainda consegue gastar a cota gratuita do dia: aí o ranking para até o dia seguinte, e o jogo continua. No plano gratuito, isso não gera cobrança.

## Pendente

- **Primeira publicação com ranking:** falta confirmar que a chave atual basta para criar o Durable Object.
- **Versão do Node:** o projeto usa a 24, instalada na máquina. A versão de longo prazo ativa passou a ser a 26.
- **INPI:** consultar se "Cubotec" está livre.
- **Celular de verdade:** os testes simulam o toque. Falta jogar em um Android e em um iPhone, com som, vibração, instalação e modo avião.
