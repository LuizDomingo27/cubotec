## 1. Como o agente deve trabalhar

1. **Entenda antes de agir.** Leia os arquivos relevantes, a estrutura do projeto e as convenções existentes antes de propor ou alterar qualquer coisa.
2. **Siga o padrão existente.** Nomes, estrutura de pastas, estilo e bibliotecas já adotadas têm prioridade sobre preferências pessoais.
3. **Mudanças pequenas e focadas.** Resolva o que foi pedido. Não refatore, renomeie ou "melhore" código fora do escopo sem avisar.
4. **Pergunte quando houver ambiguidade real.** Se uma decisão for cara de desfazer ou puder ir para dois lados razoáveis, pergunte. Caso contrário, escolha o padrão mais convencional e registre a decisão.
5. **Nunca invente.** Não crie funções, APIs, colunas, variáveis de ambiente ou pacotes que você não verificou que existem.
6. **Verifique o próprio trabalho.** Rode testes, linter e o código sempre que possível antes de dizer que terminou.
7. **Seja transparente.** Ao final, diga o que mudou, o que não foi feito e quais riscos ou pendências restam.
8. **Não faça ações destrutivas sem confirmação:** apagar arquivos, `DROP`/`DELETE` em massa, `git push --force`, reescrever histórico, alterar dados de produção.
9. **Toda correção passa pelas revisões.** Qualquer correção, por menor que seja e em qualquer tipo de arquivo (código, workflow, Dockerfile, script, configuração, documentação), passa pelas revisões de **performance, segurança e refatoração**. Depois delas vem o code review do diff, e só então o commit. A revisão é parte da correção, não uma opção a oferecer.

---

## 2. Princípios fundamentais

- **KISS** — prefira a solução mais simples que resolva o problema.
- **DRY** — elimine duplicação de _conhecimento_, mas não abstraia cedo demais (regra dos três: abstraia na terceira repetição).
- **YAGNI** — não implemente o que ainda não é necessário.
- **SOLID** — aplique com bom senso, especialmente responsabilidade única e inversão de dependência.
- **Separação de responsabilidades** — cada módulo, classe e função tem um motivo claro para existir e para mudar.
- **Fail fast** — valide cedo e falhe com mensagem clara, em vez de propagar estado inválido.
- **Legibilidade vence esperteza.** Código é lido muito mais vezes do que escrito.
- **Refatoração sempre que preciso.** - Um codigo ou funcção sempre pode ser refatorada para uma melhor performance.

---

### Estrutura de pastas sugerida

```
projeto/
├── src/
│   ├── presentation/      # UI, rotas, CLI
│   ├── services/          # casos de uso
│   ├── domain/            # entidades, regras, exceções de domínio
│   ├── infrastructure/    # repositórios, clientes externos, banco
│   ├── config/            # configuração e leitura de ambiente
│   └── shared/            # utilitários realmente genéricos
├── tests/
│   ├── unit/
│   └── integration/
├── docs/
├── .env.example
├── README.md
└── CLAUDE.md
```

---

## 4. Clean Code

### Nomes

- Nomes **revelam intenção**: `valor_total_em_aberto`, não `vt` nem `x`.
- Funções são **verbos** (`calcular_juros`), classes e variáveis são **substantivos**.
- Booleanos soam como pergunta: `esta_vencido`, `tem_permissao`.
- Evite abreviações obscuras, nomes genéricos (`data`, `info`, `temp`, `aux`) e prefixos redundantes.
- Use um único idioma de forma consistente para identificadores no projeto (e siga o já adotado).

### Funções

- Fazem **uma coisa só** e fazem bem.
- Curtas (idealmente até ~20–30 linhas) e com poucos parâmetros (até 3–4; acima disso, agrupe em objeto/estrutura).
- Sem efeitos colaterais ocultos. Se altera estado, o nome deixa isso claro.
- Evite parâmetros booleanos que mudam o comportamento (_flag arguments_); crie duas funções.
- Prefira **retornos antecipados** (_guard clauses_) a `if` aninhado em vários níveis.
- Máximo de ~2–3 níveis de indentação.

### Comentários e documentação

- O código deve se explicar. Comentário explica o **porquê**, nunca o **o quê**.
- Remova código comentado (o histórico está no Git).
- Documente APIs públicas (docstrings/JSDoc) com propósito, parâmetros, retorno e exceções.
- Nada de números e textos mágicos: use **constantes nomeadas** ou configuração.

### Organização

- Imports organizados e sem uso removidos.
- Sem código morto, sem `TODO` esquecido sem dono/contexto.
- Formatação automática (formatter) e linter obrigatórios; não discuta estilo em revisão.
- Prefira **imutabilidade** e funções puras sempre que possível.
- Prefira composição a herança.

---

## 5. Tratamento de erros (obrigatório em todo o código)

Todo código que pode falhar **deve tratar a falha de forma explícita**. Isso inclui I/O (arquivo, rede, banco), parsing, conversão de tipos, entrada do usuário e chamadas externas.

1. **Nunca engula exceções.** Proibido `except: pass` / `catch {}` vazio.
2. **Capture exceções específicas**, não a genérica (`Exception`/`Error`), exceto no ponto de entrada mais externo para registrar e responder com segurança.
3. **Valide entradas nas bordas** do sistema (tipo, faixa, formato, nulidade) e falhe cedo com mensagem clara.
4. **Use exceções de domínio próprias** (`SaldoInsuficienteError`, `RegistroNaoEncontradoError`) em vez de erros genéricos com strings.
5. **Preserve a causa original** ao relançar (`raise NovaExcecao(...) from erro`, `cause` em JS) para não perder o _stack trace_.
6. **Trate no nível certo.** Capture onde é possível fazer algo útil (recuperar, tentar de novo, traduzir o erro); caso contrário, deixe propagar.
7. **Libere recursos sempre:** use `with`/`try-finally`/`using` para arquivos, conexões e transações.
8. **Transações:** em falha, faça _rollback_ e deixe o estado consistente.
9. **Mensagens de erro:**
   - para o **usuário**: claras, em linguagem simples, sem detalhes internos;
   - para o **log**: completas, com contexto (o que se tentava fazer, identificadores relevantes) e _stack trace_.
10. **Nunca exponha** senhas, tokens, SQL, caminhos internos ou _stack traces_ ao usuário final.
11. **Retentativas** apenas para falhas transitórias, com limite e _backoff_; nunca em loop infinito.
12. **Timeouts** em toda chamada de rede ou operação externa.
13. **Não use exceção como fluxo de controle normal.**
14. Documente quais exceções cada função pública pode lançar.

Exemplo (Python):

```python
def carregar_cliente(repo: ClienteRepository, cliente_id: int) -> Cliente:
    if cliente_id <= 0:
        raise ValueError("cliente_id deve ser um inteiro positivo")
    try:
        cliente = repo.buscar_por_id(cliente_id)
    except DatabaseError as erro:
        logger.exception("Falha ao buscar cliente id=%s", cliente_id)
        raise RepositorioIndisponivelError("Não foi possível consultar clientes") from erro
    if cliente is None:
        raise ClienteNaoEncontradoError(cliente_id)
    return cliente
```

---

## 6. Testes

- Todo código novo de regra de negócio vem com **testes automatizados**; toda correção de bug vem com um teste que reproduz o bug.
- Pirâmide de testes: muitos **unitários** (rápidos, isolados), alguns de **integração** (banco, APIs), poucos de **ponta a ponta**.
- Padrão **Arrange–Act–Assert** (ou Given–When–Then); um conceito por teste.
- Nome do teste descreve o comportamento: `test_calcula_juros_para_titulo_vencido`.
- Testes **independentes e determinísticos**: sem ordem implícita, sem depender de horário, aleatoriedade ou rede real (use _mocks_/_fakes_/relógio injetável).
- Cubra **caminhos de erro e casos de borda** (nulo, vazio, limites, valores inválidos), não só o caminho feliz.
- Use bancos temporários/em memória em testes de integração; nunca dados de produção.
- A suíte deve passar antes de qualquer _commit_/PR. Não desabilite teste que falha para "passar".
- Cobertura é um indicador, não o objetivo: priorize regras críticas.

---

## 7. Segurança

- **Nunca** versione segredos (senhas, tokens, chaves). Use variáveis de ambiente ou cofre de segredos e mantenha um `.env.example` sem valores reais.
- **Trate toda entrada como não confiável:** valide, sanitize e use _allowlists_.
- **SQL:** sempre consultas **parametrizadas**; nunca concatene entrada do usuário em SQL.
- **Princípio do menor privilégio** para usuários de banco, tokens e permissões.
- Senhas com _hash_ forte e _salt_ (bcrypt/argon2); nunca em texto puro.
- Dados pessoais e sensíveis: colete o mínimo, proteja em repouso e em trânsito, e siga a **LGPD**/regulação aplicável.
- Não registre dados sensíveis em log.
- Mantenha dependências **atualizadas** e revise vulnerabilidades conhecidas.
- Tenha cuidado com `eval`, `exec`, desserialização insegura e execução de comandos de shell com entrada externa.
- Use HTTPS, valide certificados e configure CORS/CSRF corretamente em aplicações web.

---

## 8. Banco de dados

- Mudanças de esquema via **migrações versionadas**, nunca manuais e sem registro.
- Defina **chaves primárias, chaves estrangeiras, restrições** (`NOT NULL`, `UNIQUE`, `CHECK`) e **índices** adequados às consultas reais.
- Evite o problema **N+1**; busque dados em lote ou com _joins_.
- Selecione apenas as colunas necessárias; evite `SELECT *` em código de produção.
- Use **transações** para operações que precisam ser atômicas.
- Acesso a dados somente pela camada de infraestrutura (repositórios).
- Faça **backup** antes de operações destrutivas ou migrações em massa e teste a restauração.
- Armazene valores monetários com tipo decimal/inteiro em centavos, nunca _float_.
- Datas em formato consistente (preferencialmente UTC no armazenamento) e com fuso tratado explicitamente.

---

## 9. Logging e observabilidade

- Use **logging estruturado** com níveis corretos: `DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`.
- Não use `print` para diagnóstico em código de produção.
- Inclua contexto útil (IDs, operação, duração); **nunca** dados sensíveis.
- Registre erros **uma vez**, no ponto onde são tratados, para evitar logs duplicados.
- Em sistemas maiores, adote métricas, _health checks_ e rastreamento de requisições.

---

## 10. Performance

- **Meça antes de otimizar.** Otimização prematura é fonte de complexidade; use _profiling_.
- Escolha estruturas de dados e algoritmos adequados (atenção à complexidade em laços aninhados).
- Processe dados grandes em **lotes/streaming**, evitando carregar tudo em memória.
- Use _cache_ com estratégia clara de invalidação e apenas onde há ganho medido.
- Evite I/O repetido dentro de laços (consultas ao banco, leitura de arquivo, chamadas de rede).

---

## 11. Git e controle de versão

- **Commits pequenos, atômicos e coesos**, cada um compilando e passando nos testes.
- Mensagens no padrão **Conventional Commits**:
  `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `perf:`, `build:`, `ci:`.
  Ex.: `fix(cobranca): corrige cálculo de juros em títulos vencidos`
- Uma branch por tarefa (`feat/...`, `fix/...`); `main` sempre estável e _deployável_.
- **Nunca** faça _commit_ direto na `main` nem `push --force` em branches compartilhadas.
- Pull Requests pequenos, com descrição do **o quê**, **por quê** e **como testar**.
- Não versione artefatos gerados, binários grandes, dependências instaladas, bancos locais ou segredos; mantenha um `.gitignore` correto.

---

## 12. Revisão de código (checklist)

Antes de abrir ou aprovar um PR, verifique:

- [ ] Resolve o problema pedido, sem escopo extra?
- [ ] Respeita a separação em camadas?
- [ ] Nomes claros e funções pequenas?
- [ ] Erros tratados explicitamente, sem exceções engolidas?
- [ ] Entradas validadas e sem riscos de segurança (SQL injection, segredos)?
- [ ] Testes novos/atualizados e passando?
- [ ] Sem duplicação, código morto, `print`/`console.log` de depuração?
- [ ] Documentação e `README` atualizados, se necessário?
- [ ] Migrações e mudanças de configuração descritas?

---

## 13. Documentação

- O **README** deve explicar: o que o projeto faz, pré-requisitos, instalação, configuração (variáveis de ambiente), como executar, como testar e estrutura de pastas.
- Registre decisões de arquitetura relevantes (ADR) com contexto, decisão e consequências.
- Mantenha a documentação **junto do código** e atualize-a na mesma mudança que altera o comportamento.
- Mantenha um `CHANGELOG` para mudanças relevantes entre versões.

---

## 14. Dependências e configuração

- Fixe versões das dependências (`requirements.txt`/`pyproject.toml`/`package-lock.json`) para builds reproduzíveis.
- Antes de adicionar uma biblioteca nova, avalie: é necessária? É mantida? Tem licença compatível? A biblioteca padrão resolve?
- Use **ambientes isolados** (venv, containers) por projeto.
- Separe configuração do código (12-factor): nada de valores de ambiente fixos no código.
- Valide a configuração na inicialização e falhe cedo se algo obrigatório estiver faltando.

---

## 15. TypeScript, JavaScript e Node.js (stack principal)

### Ambiente e projeto

- Use a versão **LTS ativa** do Node.js; declare-a em `engines` no `package.json` e em `.nvmrc`.
- Use **um único gerenciador de pacotes** (npm ou pnpm) e **versione o lockfile**. No CI, instale com `npm ci` (ou equivalente) para builds reproduzíveis.
- Nunca versione `node_modules`, `dist`, `.env` ou arquivos de cobertura.
- Scripts padrão no `package.json`: `dev`, `build`, `start`, `test`, `lint`, `typecheck`, `format`.
- Prefira **TypeScript** em código novo. Em projetos JS puro, ative `checkJs` e use JSDoc nas APIs públicas.

### TypeScript

- `tsconfig` com **`"strict": true`**, além de `noUncheckedIndexedAccess`, `noImplicitOverride` e `noFallthroughCasesInSwitch`.
- **Proibido `any`.** Use `unknown` e faça _narrowing_; use genéricos quando o tipo variar.
- Evite _type assertions_ (`as`) e o operador não nulo (`!`); se forem inevitáveis, comente o motivo.
- Tipe explicitamente as **fronteiras** (parâmetros e retornos de funções exportadas); deixe a inferência cuidar do resto.
- Dados vindos de fora (HTTP, arquivo, banco, `process.env`) são `unknown` até serem **validados em tempo de execução** (ex.: `zod`, `valibot`); tipos TypeScript não existem em runtime.
- Modele estados com **uniões discriminadas** em vez de vários campos opcionais; prefira `as const` e uniões de strings a `enum`.
- Use `readonly` e `Readonly<T>` para dados que não devem mudar.
- Use `import type` para importações só de tipos.
- Exporte por **nome** (`export function ...`); evite `export default`, exceto onde o framework exigir.
- `tsc --noEmit` deve passar sem erros no CI.

### JavaScript moderno

- Módulos **ESM** (`import`/`export`) como padrão; evite misturar com CommonJS.
- `const` por padrão, `let` quando necessário, **nunca `var`**.
- Use sempre `===`/`!==`; use `?.` e `??` com critério (cuidado com `||` ao tratar `0` e `""`).
- Prefira `async/await` a _callbacks_ e _chains_ longas de `.then()`.
- Prefira `map`/`filter`/`reduce`/`for...of` a laços manuais com índice, sem sacrificar a legibilidade.
- Não modifique argumentos recebidos; copie com _spread_ ou `structuredClone`.
- Para dinheiro, use inteiros (centavos) ou biblioteca decimal; **nunca** `number` com ponto flutuante.
- Para datas, use bibliotecas consistentes (`date-fns`, `luxon`, `Temporal` quando disponível) e armazene em UTC.

### Assíncrono e tratamento de erros (obrigatório)

- **Toda Promise deve ser aguardada ou ter `.catch`.** Não deixe _floating promises_ (ative `@typescript-eslint/no-floating-promises`).
- Todo `await` que pode falhar fica em `try/catch` **no nível onde há algo útil a fazer**; caso contrário, deixe propagar.
- Lance sempre instâncias de `Error` (nunca strings ou objetos soltos) e **preserve a causa**: `new Error("mensagem", { cause: erro })`.
- Crie **classes de erro próprias** (`AppError`, `NotFoundError`, `ValidationError`) com código, status HTTP e mensagem segura para o usuário.
- No `catch`, trate `erro` como `unknown`: verifique `erro instanceof Error` antes de usar suas propriedades.
- Use `Promise.all` para tarefas independentes e `Promise.allSettled` quando falhas parciais forem aceitáveis; limite a concorrência em lotes grandes.
- Use **`AbortController`/timeouts** em chamadas de rede e operações externas.
- No ponto de entrada, registre handlers para `unhandledRejection` e `uncaughtException`: **registre o erro e encerre o processo de forma controlada** (nunca continue em estado desconhecido).
- Em APIs (Express/Fastify/Nest), use um **middleware central de erros**: converte erros conhecidos em respostas padronizadas e erros inesperados em `500` genérico, registrando o detalhe só no log.
- **Não bloqueie o _event loop_:** sem I/O síncrono (`readFileSync` etc.) em código de requisição e sem CPU pesada na thread principal (use `worker_threads` ou filas). Use _streams_ e `pipeline` para arquivos grandes.

Exemplo (TypeScript):

```ts
export class NotFoundError extends Error {
  constructor(recurso: string, id: string | number, options?: ErrorOptions) {
    super(`${recurso} ${id} não encontrado`, options);
    this.name = 'NotFoundError';
  }
}

export async function obterCliente(repo: ClienteRepository, id: number): Promise<Cliente> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('id deve ser um inteiro positivo');
  }
  try {
    const cliente = await repo.buscarPorId(id);
    if (!cliente) throw new NotFoundError('Cliente', id);
    return cliente;
  } catch (erro) {
    if (erro instanceof NotFoundError) throw erro;
    logger.error({ err: erro, clienteId: id }, 'Falha ao buscar cliente');
    throw new RepositorioIndisponivelError('Não foi possível consultar clientes', { cause: erro });
  }
}
```

### Arquitetura em camadas no Node

```
src/
├── presentation/   # rotas, controllers, middlewares, DTOs de entrada/saída
├── services/       # casos de uso (orquestram regra e repositórios)
├── domain/         # entidades, regras de negócio, erros de domínio
├── infrastructure/ # repositórios, banco, clientes HTTP, filas, e-mail
├── config/         # leitura e validação de variáveis de ambiente
└── main.ts         # composição das dependências e inicialização
```

- **Controllers** só validam a entrada (schema), chamam o serviço e formatam a resposta; sem regra de negócio e sem acesso direto ao banco.
- **Services** não conhecem `req`/`res` nem detalhes de framework.
- **Repositories** isolam banco e serviços externos atrás de **interfaces**; as dependências são injetadas pelo construtor (composição manual em `main.ts` ou contêiner de DI).
- Evite **dependências circulares** entre módulos (use `madge`/regra de lint para detectar).

### Configuração

- Leia `process.env` em **um único módulo** (`config/`), valide com schema na inicialização e **falhe cedo** se faltar algo obrigatório.
- Exporte um objeto de configuração tipado; o restante do código **nunca** acessa `process.env` diretamente.
- `dotenv` apenas em desenvolvimento; mantenha `.env.example` atualizado e sem valores reais.

### APIs HTTP

- Valide **body, query, params e headers** com schemas.
- Use os **códigos de status** corretos (`400`, `401`, `403`, `404`, `409`, `422`, `500`) e um **formato de erro padronizado** (ex.: `{ code, message, details? }`).
- Implemente paginação em listagens, versionamento de rota (`/v1`) e idempotência em operações sensíveis.
- Use `helmet`, CORS restritivo, **rate limiting** e limite de tamanho de _payload_.
- Exponha _endpoints_ de **health check** (`/health`, `/ready`).
- Implemente **graceful shutdown**: ao receber `SIGTERM`/`SIGINT`, pare de aceitar conexões, conclua requisições em andamento, feche banco e filas e então encerre.

### Banco de dados

- Use ORM/query builder (Prisma, Drizzle, Knex, TypeORM) com **migrações versionadas**.
- Consultas sempre **parametrizadas**; nunca concatene entrada do usuário em SQL.
- Use **pool de conexões** e transações para operações atômicas, com _rollback_ em caso de erro.
- Evite N+1 (carregue relações em lote) e retorne apenas as colunas necessárias.

### Logging

- Use um logger estruturado (**pino** ou winston); **não use `console.log`** em código de produção.
- Inclua contexto (ID de requisição, operação, duração) e **nunca** dados sensíveis (senhas, tokens, documentos).
- Registre cada erro **uma única vez**, onde ele é tratado.

### Testes

- Use **Vitest**, **Jest** ou o `node:test` nativo; padrão Arrange–Act–Assert.
- **Unitários** para services e domínio (com repositórios _fake_/_mock_); **integração** para repositórios e rotas (`supertest`, banco de teste isolado).
- Teste caminhos de erro, validação de entrada e casos de borda, não só o caminho feliz.
- Controle tempo e aleatoriedade (relógio injetável, _fake timers_); sem chamadas de rede reais.
- Testes assíncronos devem sempre aguardar a Promise (`await`/`return`).

### Qualidade e ferramentas

- **ESLint** (com `typescript-eslint`) + **Prettier**; regras mínimas: `no-explicit-any`, `no-floating-promises`, `no-unused-vars`, `eqeqeq`, `no-console`.
- **Husky + lint-staged** para rodar lint, formatação e testes relevantes antes do _commit_.
- Pipeline de CI: `install (ci)` → `lint` → `typecheck` → `test` → `build`.

### Segurança específica de Node

- Nunca use `eval`, `new Function` ou `child_process` com entrada externa sem validação rígida (prefira `execFile` com argumentos em array a `exec` com string).
- Proteja-se contra **prototype pollution** (valide chaves, evite `Object.assign` com entrada não confiável) e **ReDoS** (cuidado com regex complexas sobre entrada do usuário).
- Valide uploads (tipo, tamanho, extensão) e nunca confie no nome do arquivo enviado.
- Rode `npm audit` regularmente, mantenha dependências atualizadas e avalie cada pacote novo (manutenção, licença, necessidade real).
- Cookies com `HttpOnly`, `Secure` e `SameSite`; tokens JWT com expiração curta e segredo fora do código.

---

## 16. Python (quando aplicável)

- Siga a **PEP 8**; use _formatter_ (`black`/`ruff format`) e _linter_ (`ruff`/`flake8`).
- Use **type hints** em funções públicas e verificação estática (`mypy`/`pyright`).
- Use `dataclasses`/`pydantic` para estruturas de dados em vez de dicionários soltos.
- Use `pathlib` para caminhos e `with` para recursos; use `logging`, não `print`.
- Em **pandas**: evite laços linha a linha (prefira operações vetorizadas), valide _schema_ e tipos na entrada, não modifique o DataFrame original sem intenção (cuidado com `SettingWithCopyWarning`) e trate valores nulos explicitamente.
- Em **SQLite/SQL**: use consultas parametrizadas (`?`), feche conexões com gerenciador de contexto e controle transações.
- Em **Streamlit** (ou frameworks de UI similares): mantenha a camada de interface fina, coloque regra de negócio e acesso a dados em módulos separados, use _cache_ (`st.cache_data`/`st.cache_resource`) com critério e proteja o estado em `st.session_state`.

---

## 17. Definição de "Pronto"

Uma tarefa só está concluída quando:

1. O código funciona e atende ao requisito pedido.
2. Está organizado em camadas, legível e sem duplicação.
3. Os erros relevantes são tratados e as entradas validadas.
4. Há testes cobrindo o comportamento novo e os casos de borda; toda a suíte passa.
5. Linter, formatter e checagem de tipos passam sem erros (em Node/TS: `eslint`, `prettier` e `tsc --noEmit`).
6. Não há segredos, código morto ou logs de depuração.
7. A documentação foi atualizada.
8. O resumo final informa o que mudou, o que não foi feito e riscos conhecidos.

---

## 18. Regras de ouro

> 1. Código simples, legível e testado vale mais que código "esperto".
> 2. Nunca ignore um erro; trate-o ou propague-o com contexto.
> 3. Nunca coloque segredos ou regra de negócio onde não devem estar.
> 4. Cada camada, uma responsabilidade.
> 5. Na dúvida, pergunte; ao terminar, verifique.
> 6. Rode sempre a suite completa apos o termino da tarefa ,Nunca rode a suite completa mais de uma vez, so rode aquilo que foi corrigido.
> 7. Use sempre as Skills para analise de seguranca -> "securyt-luiz"
> 8. Use sempre as Skills para performance-algoritimo-> "analise-algoritimo-fucntion-luiz "
> 9. Use sempre as Skills para Refactore -> "/refactor-luiz"
> 10. Use sempre as Skills para code-review -> "/mattpocock-skills:code-review"
> 11. Faca sempre os teste de QA
> 12. Comece sempre com TDD: escreva o teste que falha antes do código (vermelho → verde → refatorar), em toda implementação e correção
> 13. Toda página nova ou redesenhada usa OBRIGATORIAMENTE a Skill "Emil" (`emil:emil-design-eng`) como ferramenta principal do design: visual moderno, no padrão das maiores empresas e dos sites mais modernos (estilo app), com movimento curto e de saída forte, botões que respondem ao toque, movimento reduzido respeitado, conferida no celular (375 px) e nos temas do sistema da APPLE.
> 14. Use as Skill de Animacao e de designer da APPLE da Emill.
> 15. Evitar que o app tenha aparencia de IA, sempre com a cara e animacao proficional.
> 16. Usar sempre a Skill para iniciar nova fase "mattpocock-skills:implement" (`mattpocock-skills:implement`)
> 17. Nunca rode a suite completa mais de uma vez, se deu erro, rode apenas as partes a qual foram corrigidas.
