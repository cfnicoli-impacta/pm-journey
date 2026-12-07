# Feature Specification: Ações diretas a partir do diagnóstico

**Feature Branch**: `docs/specs-003-004`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Ações diretas na tela (RF4): corrigir a RR, trocar as datas e tentar de novo, escalar ao RM para alocação manual, ou preparar o chamado para TI com a evidência pronta para o PM copiar. O PM executa por um caminho determinístico que não passa pela IA (RF5). Conforme docs/produto/prd.md e docs/produto/moscow.md."

> **Origem:** [PRD](../../produto/prd.md) (RF4, RF5, RNF3, RNF6, RNF7 e o critério de aceite "Ação em até 3 cliques"), [MoSCoW](../../produto/moscow.md) e [AI Canvas](../../produto/ai-canvas.md#no-uso-mvp).
> **Depende de:** [spec 001](../001-simulador-alocacao/spec.md) (nova tentativa), [spec 002](../002-visao-unificada/spec.md) (a tela) e [spec 003](../003-diagnostico-ia/spec.md) (a ação recomendada).
> **Confidencialidade:** todos os dados são sintéticos; o produto não se integra ao sistema de chamados real (AGENTS.md, seção 1).

## Clarifications

### Session 2026-12-07

- Q: Depois que o PM escala uma RR ao RM, em que estado ela aparece na lista? → A: Num novo estado, "escalada ao RM", fora do indicador "com falha".
- Q: Na ação "trocar as datas e tentar de novo", o sistema sugere novas datas? → A: Sim, uma sugestão determinística, e o PM também pode informar as datas por conta própria (decisão do POD, diferente da recomendação do agente).
- Q: O texto do chamado é escrito pela IA ou por um modelo fixo? → A: Por um modelo fixo, a partir do diagnóstico.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Executar a ação recomendada em até 3 cliques (Priority: P1)

Na visão unificada, a RR com falha mostra a ação recomendada pelo diagnóstico. O PM a executa ali mesmo, sem abrir outra tela: no máximo 3 cliques desde a tela inicial (o indicador, a ação e a confirmação).

**Why this priority**: É a métrica principal do produto, de 10 a 12 cliques para 2 a 3 ([PRD](../../produto/prd.md#6-métricas-de-sucesso)).

**Independent Test**: Para cada uma das 4 ações, partir da tela inicial com uma RR com falha e contar os cliques até a ação concluída.

**Acceptance Scenarios**:

1. **Given** o PM na tela inicial e uma RR com falha, **When** ele escolhe a ação recomendada, **Then** a ação é concluída em no máximo 3 cliques, contados a partir da tela inicial.
2. **Given** uma RR com falha, **When** o PM prefere outra ação que não a recomendada, **Then** as 4 ações continuam disponíveis, e a recomendada aparece em destaque.

---

### User Story 2 - Corrigir a RR (Priority: P1)

Quando a causa é erro na RR, o PM abre a edição dos campos que o simulador usa (papel, skill, região e datas) a partir da própria linha, corrige e salva. Ao salvar, a RR passa por uma nova tentativa (spec 001).

**Why this priority**: O erro na RR foi a primeira causa citada nas entrevistas.

**Independent Test**: Corrigir o skill de uma RR com erro e conferir que a nova tentativa acontece ao salvar e que a RR fica alocada.

**Acceptance Scenarios**:

1. **Given** uma RR com causa "erro na RR", **When** o PM escolhe "corrigir a RR", **Then** vê os campos papel, skill, região e datas, com o campo apontado pela evidência em destaque.
2. **Given** a edição aberta, **When** o PM salva uma correção válida, **Then** a RR passa por uma nova tentativa, e o estado na lista reflete o resultado.

---

### User Story 3 - Trocar as datas e tentar de novo (Priority: P1)

Quando a causa é falta de agenda, o sistema sugere o próximo período em que um recurso compatível está livre, com a mesma duração da RR. O PM aceita a sugestão ou informa outras datas. Quando a causa é tentativa fora do horário, o PM tenta de novo sem trocar as datas.

**Why this priority**: É a ação das causas "sem agenda" e "fora do horário", e a que melhor mostra o ganho de cliques.

**Independent Test**: Numa RR sem agenda, aceitar a sugestão e conferir que a RR fica alocada; repetir informando datas manualmente.

**Acceptance Scenarios**:

1. **Given** uma RR com causa "sem agenda nas datas", **When** o PM escolhe "trocar as datas e tentar de novo", **Then** vê uma sugestão de datas com um recurso compatível livre e a mesma duração, e pode aceitá-la ou informar outras datas.
2. **Given** a sugestão aceita, **When** o PM confirma, **Then** as datas da RR mudam e uma nova tentativa acontece.
3. **Given** que não há nenhum período livre com recurso compatível no horizonte de busca, **When** o PM escolhe a ação, **Then** o sistema informa que não há sugestão, e o PM pode informar as datas ou escalar ao RM.
4. **Given** uma RR com causa "fora do horário da automação", **When** o PM escolhe tentar de novo, **Then** a nova tentativa acontece com as mesmas datas, sem passar pela troca de datas.

---

### User Story 4 - Escalar ao RM com o diagnóstico (Priority: P1)

Quando a causa é skills desatualizados (ou quando o PM decide), ele escala a RR ao RM para alocação manual. O diagnóstico vai anexado à RR, para o RM não precisar investigar de novo, e a RR passa ao estado "escalada ao RM".

**Why this priority**: É o caminho que hoje resolve a urgência, mas que a empresa quer evitar; o diagnóstico anexado reduz o retrabalho do RM.

**Independent Test**: Escalar uma RR e conferir que o estado muda, que o diagnóstico fica registrado na RR e que ela sai do indicador "com falha".

**Acceptance Scenarios**:

1. **Given** uma RR com falha, **When** o PM confirma "escalar ao RM", **Then** a RR passa a "escalada ao RM", com o diagnóstico registrado na própria RR, e sai do indicador "com falha".
2. **Given** uma RR escalada e ainda não alocada, **When** o PM desfaz a escalação, **Then** ela volta ao estado anterior.

---

### User Story 5 - Preparar o chamado com a evidência (Priority: P1)

Quando a causa é pré-requisito ausente ou falha da plataforma, o PM gera o texto do chamado, montado por um modelo fixo com a RR, o projeto, a causa, a evidência e as tentativas, e o copia com um clique para abrir pelos próprios canais.

**Why this priority**: Hoje o chamado leva cerca de 2 dias para resolver (entrevista 02); um chamado com a evidência pronta corta a ida e volta.

**Independent Test**: Gerar o texto para uma RR com pré-requisito ausente e conferir que contém a RR, o projeto, o pré-requisito que falta e as tentativas, e que o copiar funciona.

**Acceptance Scenarios**:

1. **Given** uma RR com causa "pré-requisito do projeto ausente", **When** o PM escolhe "preparar o chamado", **Then** vê o texto com o identificador da RR, o projeto, o pré-requisito que falta, a evidência e as datas e horas das tentativas.
2. **Given** o texto exibido, **When** o PM clica em copiar, **Then** o texto vai para a área de transferência, e o sistema registra que o chamado foi preparado.

---

### User Story 6 - Medir cliques, tempo e diagnóstico seguido (Priority: P2)

Cada ação registra os cliques desde a tela inicial, o tempo desde a falha até a ação e se a ação executada foi a recomendada.

**Why this priority**: É a RNF7, que instrumenta as métricas que validam a hipótese. É P2 porque não muda o que o PM vê, mas precisa estar pronta antes do teste do MVP.

**Independent Test**: Executar cada ação e conferir que o registro traz os cliques, o tempo e a indicação de recomendada ou não.

**Acceptance Scenarios**:

1. **Given** uma ação concluída, **When** o POD consulta os registros, **Then** encontra a ação, os cliques desde a tela inicial, o tempo desde a última falha e se ela era a recomendada.

---

### Edge Cases

- Duas sessões do mesmo PM agindo na mesma RR: a segunda ação vê o estado atual e é recusada se a RR já não estiver em falha, com uma mensagem clara.
- Correção que deixa a RR inválida (por exemplo, fim antes do início): o sistema recusa o salvamento e aponta o campo.
- Ação numa RR com diagnóstico desatualizado ou indisponível: as 4 ações continuam disponíveis, sem destaque de recomendada.
- Falha da plataforma ativa durante a nova tentativa: a tentativa falha de novo e é gravada normalmente (spec 001).
- Copiar para a área de transferência bloqueado pelo navegador: o texto fica selecionável para cópia manual.
- PM sem permissão sobre a RR (outra carteira): nenhuma ação é oferecida.

## Requirements *(mandatory)*

### Functional Requirements

**Ações (RF4)**

- **FR-001**: Toda RR com falha ou bloqueada por pré-requisito MUST oferecer as 4 ações: corrigir a RR; trocar as datas e tentar de novo; escalar ao RM; preparar o chamado.
- **FR-002**: A ação recomendada pelo diagnóstico (spec 003) MUST aparecer em destaque; sem diagnóstico, nenhuma aparece em destaque.
- **FR-003**: Cada ação MUST ser concluída em no máximo 3 cliques a partir da tela inicial, sem sair da visão unificada.
- **FR-004**: "Corrigir a RR" MUST permitir editar papel, skill, região e datas, validar os campos e, ao salvar, provocar uma nova tentativa (spec 001).
- **FR-005**: "Trocar as datas e tentar de novo" MUST sugerir, por regra determinística, o primeiro período a partir de hoje em que um recurso compatível está livre pela mesma duração da RR, dentro de um horizonte de busca configurável; o PM MUST poder aceitar a sugestão ou informar outras datas.
- **FR-006**: Quando a causa é "fora do horário da automação", a ação MUST permitir tentar de novo sem trocar as datas.
- **FR-007**: "Escalar ao RM" MUST mudar a RR para o novo estado "escalada ao RM", registrar o diagnóstico na RR e permitir desfazer enquanto a RR não estiver alocada.
- **FR-008**: O estado "escalada ao RM" MUST aparecer na lista e no filtro por estado (spec 001) e MUST NOT contar no indicador "com falha" (spec 002).
- **FR-009**: "Preparar o chamado" MUST montar o texto por um modelo fixo, com o identificador da RR, o projeto, a causa, a evidência e as datas e horas das tentativas, e oferecer a cópia com um clique; o produto não abre o chamado.

**Execução determinística (RF5)**

- **FR-010**: Toda ação MUST ser executada pelo PM, por um caminho que não passa pela IA; a IA não pode disparar nenhuma ação.
- **FR-011**: Toda ação MUST respeitar a carteira do PM e o conjunto de permissões do app (RNF3), e conferir o estado atual da RR antes de executar.
- **FR-012**: As ações MUST atender a WCAG AA (RNF6), inclusive a cópia do texto e a escolha de datas por teclado.

**Instrumentação (RNF7)**

- **FR-013**: Cada ação concluída MUST registrar: a ação, a RR, os cliques desde a tela inicial, o tempo desde a última tentativa com falha e se a ação era a recomendada.

### Key Entities

- **Ação do PM**: registro de uma ação concluída; tem o tipo, a RR, o momento, os cliques desde a tela inicial, o tempo desde a falha e se seguiu a recomendação.
- **Sugestão de datas**: o período sugerido para uma RR, com a mesma duração e um recurso compatível livre; não reserva o recurso.
- **Texto do chamado**: montado pelo modelo fixo a partir do diagnóstico; não é guardado, só o registro de que foi preparado.
- **RR**: ganha o estado "escalada ao RM" e o diagnóstico anexado ao escalar (complementa a [spec 001](../001-simulador-alocacao/spec.md#key-entities)).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: As 4 ações são concluídas em no máximo 3 cliques a partir da tela inicial, em 100% dos cenários de teste.
- **SC-002**: Nos cenários sintéticos de "sem agenda", aceitar a sugestão de datas leva a RR ao estado "alocada" em 100% dos casos em que existe período livre.
- **SC-003**: 100% das ações concluídas ficam registradas com cliques, tempo desde a falha e indicação de recomendada.
- **SC-004**: Nenhuma ação é executada sem um clique de confirmação do PM, e nenhuma é disparada pela IA, o que é verificado também nos casos adversariais do eval (spec 003).
- **SC-005**: No teste do MVP, o tempo da falha até a ação correta fica abaixo da linha de base declarada nas entrevistas (cerca de 2 dias quando depende de chamado).

## Assumptions

- O sistema de chamados é externo e não é integrado; o PM abre o chamado pelos próprios canais (Won't do MoSCoW).
- O RM recebe a RR escalada pelas telas padrão, com o diagnóstico registrado; a visão própria do RM é o RF8 (Won't).
- A sugestão de datas não reserva o recurso; se outra RR o ocupar antes, a nova tentativa pode falhar e é gravada normalmente.
- O horizonte de busca da sugestão de datas tem um valor padrão definido no plano (checkpoint 04), configurável sem alterar código.
- "Tentar de novo" sem trocar as datas é uma variante da ação "trocar as datas e tentar de novo", e não uma quinta ação.
- A contagem de cliques começa na tela inicial da visão unificada e conta só os cliques do PM, não a digitação.
