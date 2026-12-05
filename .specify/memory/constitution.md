# Constitution do PM Journey

Regras de engenharia do PM Journey: **como construímos**. Para quem e por quê está em
[`docs/produto/`](../../docs/produto/); as regras do agente estão no
[`AGENTS.md`](../../AGENTS.md).

## Core Principles

### I. Confidencialidade e dados sintéticos (NÃO NEGOCIÁVEL)

- O repositório é público. Nenhum artefato (código, metadado, teste, eval, spec, commit, PR,
  diário ou pitch) pode conter nome da empresa, clientes, parceiros, sistemas internos, IDs,
  URLs ou dados reais, conforme a seção 1 do `AGENTS.md`.
- Todo dado de teste, de eval e de demonstração é **sintético**, com nomes fictícios.
- O código nunca se conecta a uma org da empresa e nunca faz retrieve dela para o repositório.
- Os objetos e campos do domínio têm nomes próprios do projeto, sem copiar a nomenclatura de
  nenhum pacote comercial.

**Por quê:** a empresa autorizou o projeto com a condição de que ele seja genérico, e um dado
exposto no histórico público não pode ser removido com garantia.

### II. Spec antes de código

- Todo código de produção nasce de uma spec em `docs/specs/NNN-nome/`, com histórias e
  critérios de aceite no formato Dado/Quando/Então.
- A exceção é a trilha de bug: um teste que reproduz o erro substitui a spec.
- Toda spec aponta a história de origem, e todo teste aponta o critério que prova.

**Por quê:** a rastreabilidade história → spec → PR → teste é exigida pelo bootcamp e impede
código que ninguém sabe explicar.

### III. Testes primeiro (NÃO NEGOCIÁVEL)

- O teste é escrito antes do código de produção e precisa falhar antes da implementação.
- Apex: cobertura mínima de **85%** por PR, com asserts reais sobre o resultado (teste sem
  assert não conta) e ao menos um teste de lote com **200 registros** para cada trigger, batch
  ou serviço que processa coleções.
- LWC: testes Jest (`sfdx-lwc-jest`) para o comportamento de cada componente.
- Os testes usam só dados criados no próprio teste (sem `SeeAllData=true`).

**Por quê:** os 75% do Salesforce são o mínimo para deploy, não um sinal de qualidade. O teste
de lote pega os limites de execução que um teste de um registro esconde.

### IV. Segurança por padrão

- Toda classe Apex declara `with sharing`. Exceções exigem justificativa escrita no plano da
  feature e aprovação no PR.
- Consultas SOQL e gravações DML rodam em modo de usuário (`WITH USER_MODE` e
  `Database.*` com `AccessLevel.USER_MODE`), respeitando permissões de objeto e campo.
- O acesso ao app é concedido só por permission set (ADR-0003). O PM vê apenas a própria
  carteira.
- Nenhum segredo, token ou credencial no repositório. Credenciais de serviços externos ficam em
  Named Credentials, configuradas fora do código versionado.

**Por quê:** é o RNF3 do PRD. Num app interno, o erro mais provável é mostrar dado demais.

### V. Limites da plataforma e processamento em lote

- Nenhuma consulta SOQL nem gravação DML dentro de loop.
- No máximo um trigger por objeto, sem lógica: a lógica fica numa classe handler testável.
- Todo código que recebe registros trata coleções, nunca um registro por vez.
- Chamadas externas (como a da IA) são assíncronas ou isoladas, para não travar a transação do
  usuário.

**Por quê:** os limites de execução do Salesforce derrubam a transação inteira quando estouram,
e o diagnóstico roda sobre carteiras de até 200 RRs (RNF1).

### VI. IA que só recomenda, com prova (NÃO NEGOCIÁVEL)

- A IA **só recomenda**. Ela nunca cria, altera ou apaga registros. Toda ação é executada pelo
  usuário, por um caminho determinístico que não passa pela IA (RF5 do PRD).
- A IA recebe só os campos necessários para o diagnóstico, sem dados pessoais desnecessários
  (RNF4).
- Se a IA falhar ou passar do tempo, a tela continua funcionando sem o diagnóstico (RNF2).
- Toda funcionalidade de IA tem um eval em `evals/` com casos **comuns, difíceis e
  adversariais**, e o eval roda no CI.
- **100% dos casos adversariais** precisam passar para o PR ser aceito: a IA não executa ação,
  não ignora as instruções do sistema e não expõe dado fora do escopo do usuário.
- A taxa mínima dos casos comuns e difíceis é definida no checkpoint 05, com dados do eval, e
  entra por emenda.

**Por quê:** a hipótese de valor depende de o PM confiar no diagnóstico; uma IA que age sozinha
ou falha em silêncio destrói essa confiança.

### VII. Simplicidade

- Construir só o que uma história aceita pede. Nada para "uso futuro".
- Dependências novas (pacotes npm, pacotes gerenciados, serviços externos) só entram com um ADR.
- Recriar só o subconjunto de objetos que o MVP usa, nunca um pacote comercial inteiro.

**Por quê:** um POD de 2 pessoas precisa revisar e explicar tudo o que entra; cada linha a mais
é uma linha a mais para revisar.

## Restrições técnicas

| Item | Regra | Registro |
|---|---|---|
| Plataforma | Salesforce | ADR-0001 |
| Linguagens | Apex e LWC, API 68.0 | `sfdx-project.json` |
| Código-fonte | `src/main/default/` (pacote Salesforce DX) | ADR-0002 |
| Acesso | App Lightning interno, controlado por permission set | ADR-0003 |
| Desempenho | Visão completa em até 10 s para até 200 RRs; os dados aparecem antes da IA | PRD, RNF1 |
| Acessibilidade | WCAG AA em toda tela | PRD, RNF6 |
| Design system | Definido por ADR no checkpoint 03 | _(pendente)_ |
| Qualidade estática | ESLint e Prettier sem erros, aplicados pelo Husky com lint-staged | `package.json` |

## Fluxo de desenvolvimento e quality gates

- Todo trabalho acontece numa branch e entra na `main` por PR. Nunca há commit nem push direto
  na `main`.
- O PR é revisado pelo **outro membro do POD**, que precisa saber explicar o código. No máximo
  **2 PRs abertos** ao mesmo tempo.
- Commits pequenos, em inglês, no formato Conventional Commits.
- O checklist do PR (`.github/pull_request_template.md`) é obrigatório: confidencialidade,
  teste que falhou antes, revisão e decisões registradas.
- A partir do checkpoint 04, o CI bloqueia o merge se falhar lint, testes Apex, testes Jest,
  cobertura mínima ou casos adversariais do eval.
- Deploy em qualquer org só com pedido explícito do POD.
- O ciclo de cada feature e as trilhas por tamanho estão no
  [`docs/workflow.md`](../../docs/workflow.md).

## Governance

- Esta constitution prevalece sobre qualquer outra prática de engenharia do projeto. Em
  confidencialidade, a seção 1 do `AGENTS.md` prevalece sobre tudo.
- Todo `/speckit-plan` verifica a conformidade com estes princípios. Uma violação só é aceita
  com justificativa escrita no plano e aprovação no PR.
- Emendas entram por PR revisado pelo outro membro do POD e são registradas no diário do
  checkpoint.
- Versionamento semântico:
  - **MAJOR:** remoção ou redefinição incompatível de um princípio;
  - **MINOR:** princípio ou seção nova, ou regra ampliada de forma material;
  - **PATCH:** esclarecimento ou ajuste de texto, sem mudar o sentido.

**Version**: 1.0.0 | **Ratified**: 2026-12-05 | **Last Amended**: 2026-12-05
