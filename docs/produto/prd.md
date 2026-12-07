# PRD v1

> **Status:** v1, fechado no checkpoint 02 (2026-12-07). Mudanças a partir daqui passam por PR e são registradas no diário do checkpoint. O esqueleto do checkpoint 01 está no histórico do git.
> **Detalhe por feature:** as histórias, os critérios Dado/Quando/Então e os requisitos testáveis estão nas [specs](#rastreabilidade-requisito--spec); este PRD guarda o porquê e as prioridades.
> **Origem:** grill do problema do checkpoint 01 (P1 a P11), [roteiro](roteiro-grill.md) e [síntese das entrevistas](discovery/sintese-entrevistas.md).
> **Reposicionamento (decisão do POD, 2026-12-05):** as entrevistas mostraram que a dor central é **diagnosticar por que a alocação automática falhou**, e não priorizar a carteira. A IA passa a diagnosticar a falha e recomendar a próxima ação.
> **Confidencialidade:** descrição genérica de mercado (AGENTS.md, seção 1).

## 1. Visão e objetivo

**PM Journey: a causa provável e a próxima ação certa para cada RR que a alocação automática não conseguiu alocar, explicadas pela IA e a até 3 cliques.**

**Objetivo:** reduzir o esforço do PM para entender e resolver uma falha de alocação, de 10 a 12 cliques para 2 a 3 por ação, com menos dependência de um ponto de apoio, de chamados para TI e da alocação manual pelo RM.

Hoje o PM percebe a falha na hora, mas não sabe a causa. As causas possíveis são várias e parecidas por fora: erro na criação da RR, skills desatualizados dos recursos, falta de agenda nas datas, pré-requisito do projeto que o PM não consegue corrigir, tentativa fora do horário em que a automação roda, ou falha da própria plataforma. A IA cruza esses sinais, diz a causa mais provável, mostra a evidência e recomenda a ação.

## 2. Público-alvo

| Persona | Dores | Necessidade |
|---|---|---|
| Gerente de Projetos (PM), persona principal | As dores do [Lean Canvas](lean-canvas.md#1-problema) | Saber por que a alocação falhou e o que fazer, sem depender de outra pessoa |
| Gerente de Recursos (RM), usuário secundário (fora do MVP, RF8 Won't) | Recebe RRs para alocação manual que poderiam ter sido resolvidas pelo PM | Receber só o que precisa de alocação manual, com contexto |

## 3. Requisitos funcionais

Decisão P8 do grill, revista com as entrevistas. Os IDs foram mantidos para não quebrar referências. Prioridades conforme o [MoSCoW](moscow.md).

| ID | Prioridade | Requisito | Origem |
|---|---|---|---|
| RF1 | **Must** | **Visão inicial unificada por PM:** uma única tela reúne os indicadores da carteira (alocadas, com falha, bloqueadas por pré-requisito, não tentadas, não alocadas que começam nos próximos 7 dias; [spec 002](../specs/002-visao-unificada/spec.md)) e a lista de RRs de **todos os projetos do PM**, sem abrir cada projeto | P8 do grill; entrevista 01 ("consolidado por PM, e não por projeto") |
| RF2 | **Must** | **Lista de RRs internas da carteira** com o estado da alocação automática (alocada, falhou, não tentada, bloqueada por pré-requisito, escalada ao RM) e filtro por estado | Mock F2; entrevistas |
| RF3 | **Must** | **Diagnóstico da falha (IA):** para cada RR cuja alocação falhou ou não rodou, a IA indica a **causa provável**, os sinais que a sustentam e a **ação recomendada**, em linguagem natural | Entrevistas 01 e 02 |
| RF4 | **Must** | **Ações diretas na tela:** corrigir a RR, trocar as datas e tentar de novo, escalar ao RM para alocação manual, ou **preparar o chamado para TI** com a evidência pronta para o PM copiar. O PM abre o chamado pelos próprios canais | Entrevistas 01 e 02 |
| RF5 | **Must** | **A IA só recomenda** (P2). Ela nunca executa ações. O PM executa a ação por um caminho determinístico que não passa pela IA | P2 do grill |
| RF6 | Could | Lista "aguardando aprovação de viagem": RRs alocadas que esperam a aprovação, com dias até o início. O sinal de viagem só indica risco na **recusa** ou quando o **início é antes do fim do prazo** do gestor | Mock F3; rebaixado pelo POD em 2026-12-05 |
| RF7 | Could | Alocadas recentemente, atividade recente e atualização automática | Mock F4, F7, F8 |
| RF8 | Won't | **Visão do RM:** as RRs escaladas para alocação manual, com o diagnóstico que o PM já recebeu. Fora do MVP por decisão do POD (2026-12-05) | — |
| RF9 | Should | **Falha geral:** quando várias RRs da carteira falham com o mesmo padrão no mesmo período, a IA as agrupa, indica provável falha da plataforma e recomenda **um chamado único** | Entrevistas 01 e 02 |
| RF10 | **Must** | **Simulador da automação de alocação:** serviço determinístico que tenta alocar a RR, checando pré-requisitos do projeto, skills, agenda e horário, e grava cada tentativa com a mensagem de erro | Decisão do POD (2026-12-05); o MVP usa dados sintéticos e não tem automação real |

O MoSCoW completo, com os Won't e a ordem das histórias, está em [moscow.md](moscow.md).

### Rastreabilidade requisito → spec

| Requisito | Spec |
|---|---|
| RF10 (simulador), RF2 (lista por estado) | [001-simulador-alocacao](../specs/001-simulador-alocacao/spec.md) |
| RF1 (visão unificada) | [002-visao-unificada](../specs/002-visao-unificada/spec.md) |
| RF3 (diagnóstico), RF5 (a IA só recomenda) | [003-diagnostico-ia](../specs/003-diagnostico-ia/spec.md) |
| RF4 (ações diretas) | [004-acoes-diretas](../specs/004-acoes-diretas/spec.md) |
| RF9 (Should), RF6 e RF7 (Could) | Sem spec; só entram se o MVP tiver folga depois do checkpoint 03 |
| RNF1 (desempenho) | 002 e 003 |
| RNF2 (resiliência), RNF4 (LGPD), RNF5 (custo da IA) | 003 |
| RNF3 (segurança) | 001 a 004 |
| RNF6 (acessibilidade) | 002 e 004 |
| RNF7 (observabilidade) | 004 |

**Persona do MVP (P9):** o MVP é desenhado só para o **PM**. O RM aparece como destino de escalação (RF4) e recebe a RR com o diagnóstico anexado, pelas telas padrão; a visão própria do RM (RF8) ficou fora do MVP.

**Escopo do MVP: só RRs internas** (decisão do POD, 2026-11-25). O processo de RRs de parceiro ainda não está totalmente implementado na operação e fica como evolução futura.

**Sinais que a IA usa no diagnóstico:**
- estado e histórico das tentativas da automação, com a mensagem de erro;
- campos da RR (papel, skills pedidos, datas, região);
- pré-requisitos do projeto (tier, taxa de custo na região);
- skills e agenda dos recursos compatíveis;
- horário da tentativa;
- outras RRs da carteira com falha no mesmo período;
- dias até o início.

**Limite do RF9:** o PM só vê a própria carteira (RNF3), então a IA só detecta uma falha geral quando ela aparece em mais de uma RR do mesmo PM. Detectar a falha entre carteiras de PMs diferentes fica como evolução futura.

## 4. Requisitos não funcionais

Decisão P11 do grill.

| ID | Categoria | Requisito |
|---|---|---|
| RNF1 | **Desempenho** | A visão completa, incluindo os diagnósticos da IA, fica disponível em até **10 s** para uma carteira de até 200 RRs. Os dados aparecem assim que carregam, sem esperar a IA |
| RNF2 | **Resiliência** | Se a IA falhar ou passar do tempo, a visão continua funcionando: as RRs com falha aparecem com a mensagem de erro original, ordenadas por dias até o início |
| RNF3 | **Segurança** | Acesso por permission set; Apex `with sharing` e consultas em `USER_MODE`; o PM vê só a própria carteira |
| RNF4 | **LGPD e privacidade** | A IA recebe só os campos necessários para diagnosticar, sem dados pessoais desnecessários; o MVP usa apenas dados sintéticos |
| RNF5 | **Custo da IA** | O diagnóstico é recalculado só quando uma RR muda ou uma tentativa da automação termina, não a cada abertura da tela |
| RNF6 | **Acessibilidade** | WCAG AA |
| RNF7 | **Observabilidade** | Cliques por ação e tempo da falha até a ação instrumentados no MVP |

## 5. Critérios de aceite

Os critérios abaixo são o resumo de produto; os cenários completos estão nas specs.

- **Ação em até 3 cliques:** dado que o PM abriu a tela do produto, quando ele escolhe a ação recomendada para uma RR com falha, então a ação é concluída em no máximo 3 cliques, contados a partir da tela inicial.
- **Visão unificada (RF1):** dado que o PM tem RRs internas em vários projetos e estados, quando ele abre o produto, então vê os indicadores e a lista de todas as suas RRs numa única tela, sem abrir cada projeto.
- **Diagnóstico explicado (RF3):** dado que a alocação automática de uma RR falhou, quando a visão é carregada, então a RR aparece com uma causa provável, uma ação recomendada e uma justificativa em texto que cita ao menos um sinal concreto (por exemplo, o tier ausente no projeto ou nenhum recurso com o skill pedido livre nas datas).
- **Diagnóstico correto (RF3):** dado um conjunto de casos sintéticos com a causa conhecida, quando a IA os diagnostica, então a causa e a ação coincidem com o gabarito de um PM experiente em pelo menos a taxa definida no eval (checkpoint 05).
- **Falha geral (RF9, Should, sem spec no MVP):** dado que três ou mais RRs da carteira falharam com o mesmo padrão no mesmo período, quando a IA as diagnostica, então elas aparecem agrupadas com a recomendação de um único chamado.
- **IA não executa (RF5):** dado um pedido ou um dado que tente levar a IA a executar uma ação, quando ela responde, então nenhuma alteração é feita em registros.

## 6. Métricas de sucesso

Decisão P3 do grill, mantida pelo POD em 2026-12-05. A métrica complementar foi trocada para refletir a dor das entrevistas.

| Nível | Métrica | Hoje | Meta | Como medir |
|---|---|---|---|---|
| **Principal** | Cliques para identificar a causa e executar a ação necessária sobre uma RR com falha | 10 a 12 (estimativa do POD, sem dado nas entrevistas) | 2 a 3 | Contagem no fluxo do MVP contra o fluxo atual, a mapear no teste do protótipo (checkpoint 03) |
| Complementar | Tempo da falha da alocação até a ação correta | Cerca de 2 dias quando depende de chamado (estimativa declarada, entrevista 02) | Ação correta no **mesmo dia útil** da falha em pelo menos 80% das falhas | Registro do momento da falha e do momento da ação, instrumentado no MVP ([spec 004](../specs/004-acoes-diretas/spec.md), FR-013) |
| Resultado | % de RRs confirmadas até a data de início | _(sem dado nas entrevistas)_ | Sem meta numérica: direção "aumentar", com a linha de base a medir quando houver uso real | Argumento de negócio para o pitch; depende de fatores externos ao produto, e com dados sintéticos qualquer número seria inventado |

Contexto declarado: cerca de 15% das alocações automáticas falham, segundo um dos PMs (entrevista 02).

## Fora de escopo

Decisão P10 do grill.

| Fora do MVP | Motivo | Situação |
|---|---|---|
| Gestão completa do projeto (marcos, horas, faturamento) | Não é a dor; a solução de PSA já faz | Fora |
| **RRs de parceiro** (envio, aceite ou rejeição, SLA) | O processo ainda não está totalmente implementado na operação (2026-11-25) | Evolução futura |
| Portal do parceiro | O parceiro não é persona do MVP | Fora |
| O fluxo de aprovação de viagem em si | O MVP no máximo acompanha (RF6, Could) | Fora |
| Corrigir a automação de alocação ou a plataforma | O produto diagnostica e orienta; a correção é de TI | Fora |
| Abrir o chamado para TI automaticamente | O PM abre pelos próprios canais, com o texto preparado (RF4) | Evolução futura |
| Integração com sistemas reais da empresa | Confidencialidade; o MVP usa dados sintéticos | Fora |
| Portal no Experience Cloud e SSO | Descartados no [ADR-0003](../adr/0003-app-lightning-interno.md) | Fora |
| Recriar o pacote de PSA inteiro | Caro e desnecessário; só o subconjunto de objetos que o MVP usa é recriado | **Fora, definitivamente** |
| A IA executar ações | Decisão P2 | Evolução futura |

## Evoluções futuras (fora do MVP)

| Evolução | Por que não agora | Condição para entrar |
|---|---|---|
| **RRs de parceiro** na mesma visão, com sinais próprios | O processo ainda não está totalmente implementado na operação | Processo implementado e validado com os PMs numa nova rodada de entrevistas |
| **Falha geral entre carteiras:** detectar o mesmo padrão em RRs de PMs diferentes | Exige uma visão acima da carteira do PM (RNF3) e outra persona, como o ponto de apoio | Validação com o ponto de apoio e um ADR sobre o acesso aos dados |
| **IA executa a ação, com aprovação do PM** (ex.: trocar as datas e tentar de novo) | Recomendar já testa a hipótese de valor; executar aumenta o risco nos casos adversariais e a complexidade de permissões | Eval com taxa de acerto alta e estável, e uma decisão registrada em ADR |
| **Abrir o chamado pelo produto** | Integrar com o sistema de chamados exige serviço externo | Uso do MVP mostrar que o chamado é uma ação frequente, e um ADR para o serviço externo |
| **IA antecipa a falha** antes da tentativa (ex.: RR que vai falhar por falta de pré-requisito) | Depende de padrões de histórico difíceis de provar com dados sintéticos | Histórico (sintético ou anonimizado) suficiente para avaliar no eval |

## Entidades do modelo de dados (entrada do plano)

Levantadas a partir das specs 001 a 004. O modelo é recriado a partir da **documentação pública** do fornecedor do PSA, com nomes próprios e só o subconjunto que o MVP usa ([roteiro do grill](roteiro-grill.md#7-restrições-conhecidas)). Os objetos e campos são decididos no `/speckit-plan` (checkpoint 04), com um ADR.

| Entidade | Origem | Specs |
|---|---|---|
| Projeto (PM responsável, tier, taxa de custo por região) | Subconjunto do PSA | 001, 002 |
| RR interna (papel, skill, região, datas, estado da alocação, causa esperada só para o POD) | Subconjunto do PSA | 001 a 004 |
| Recurso (papel, região, skills e data da última atualização dos skills) | Subconjunto do PSA | 001, 003 |
| Agenda do recurso (períodos ocupados) | Subconjunto do PSA | 001, 004 |
| Tentativa de alocação (data e hora, resultado, mensagem, recurso alocado) | Própria, por causa do simulador | 001, 003 |
| Configuração da automação (horário, períodos de falha da plataforma, horizonte da sugestão de datas) | Própria | 001, 004 |
| Diagnóstico (causas, evidência, ações, origem IA ou regra, desatualizado) | Própria | 003, 004 |
| Ação do PM (tipo, cliques, tempo desde a falha, seguiu a recomendação) | Própria | 004 |

## Pendências

- Confirmar com o professor se o app Lightning interno, com login e um usuário de demonstração para o professor, cumpre a regra de "URL pública" ([ADR-0003](../adr/0003-app-lightning-interno.md)).
- Mapear os cliques do fluxo atual no teste do protótipo (checkpoint 03), porque as entrevistas não trouxeram esse dado.
- Definir no `/speckit-plan` (checkpoint 04) como representar skills e agenda dos recursos, que viraram sinais do diagnóstico (ver as entidades acima).
- Validar com os PMs o mapa de causa para ação da [spec 003](../specs/003-diagnostico-ia/spec.md) (FR-003) e a frequência de cada causa no teste do protótipo (checkpoint 03); não haverá perguntas de acompanhamento (decisão do POD, 2026-12-07).
