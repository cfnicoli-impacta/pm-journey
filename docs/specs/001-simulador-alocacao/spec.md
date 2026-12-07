# Feature Specification: Simulador da alocação e lista de RRs por estado

**Feature Branch**: `docs/specs-001-002`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Simulador da automação de alocação (RF10) e lista de RRs com o estado da alocação (RF2), conforme docs/produto/prd.md e docs/produto/moscow.md."

> **Origem:** [PRD](../../produto/prd.md) (RF2, RF10, RNF3), [MoSCoW](../../produto/moscow.md) e [AI Canvas](../../produto/ai-canvas.md#1-por-que-ia).
> **Papel no MVP:** walking skeleton. Sem IA, o PM já vê quais RRs falharam e com qual mensagem. As specs 002 a 004 se apoiam nesta.
> **Confidencialidade:** todos os dados são sintéticos; nenhum nome, mensagem de erro ou regra real da empresa (AGENTS.md, seção 1).

## Clarifications

### Session 2026-12-07

- Q: Quando uma RR é tentada fora do horário em que a automação roda, o que o simulador deve fazer? → A: Grava a tentativa como falha, com a mesma mensagem genérica de "nenhum candidato".
- Q: Em que momento uma RR passa por uma tentativa de alocação? → A: Quando fica pronta para alocação, no horário real em que é salva; o POD também pode disparar uma rodada com horário simulado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver o estado da alocação de cada RR (Priority: P1)

O PM abre a lista das RRs internas da sua carteira e vê, para cada uma, o estado da alocação automática (alocada, falhou, não tentada, bloqueada por pré-requisito), a data da última tentativa e a mensagem de erro registrada. Ele filtra por estado para enxergar só as que falharam.

**Why this priority**: Sem o estado da alocação, o PM não sabe quais RRs falharam (MoSCoW, RF2). É a base de tudo o que vem depois.

**Independent Test**: Com a carteira sintética carregada e uma rodada do simulador executada, o PM abre a lista, filtra por "falhou" e confere que aparecem exatamente as RRs que o gabarito dos dados marca como falha.

**Acceptance Scenarios**:

1. **Given** um PM com RRs internas em vários projetos e estados, **When** ele abre a lista, **Then** vê todas as suas RRs internas, cada uma com o estado da alocação, os dias até o início, a data da última tentativa e a mensagem de erro, quando houver.
2. **Given** a lista aberta, **When** o PM filtra por "falhou", **Then** só aparecem as RRs cuja última tentativa falhou, ordenadas pelos dias até o início, das mais próximas para as mais distantes.
3. **Given** dois PMs com carteiras diferentes, **When** um deles abre a lista, **Then** não vê nenhuma RR da carteira do outro.
4. **Given** uma RR que nunca passou pelo simulador, **When** o PM abre a lista, **Then** ela aparece como "não tentada", sem mensagem de erro.

---

### User Story 2 - O simulador tenta alocar e registra cada tentativa (Priority: P1)

Uma rodada do simulador percorre as RRs internas prontas para alocação, aplica as checagens fixas da automação (horário, disponibilidade da plataforma, pré-requisitos do projeto, recursos com o papel, o skill e a região pedidos, agenda livre nas datas) e grava cada tentativa com o resultado e a mensagem. O comportamento é determinístico: os mesmos dados e o mesmo horário simulado produzem sempre o mesmo resultado.

**Why this priority**: O MVP não tem automação real. O simulador gera as falhas que a IA diagnostica (spec 003), dá efeito ao "tentar de novo" (spec 004) e serve de base para o diagnóstico por regras do eval.

**Independent Test**: Para cada uma das 6 causas do AI Canvas existe ao menos um cenário sintético. Ao rodar o simulador, cada cenário termina no estado e com a mensagem esperados no gabarito, e uma segunda rodada nos mesmos dados repete os resultados.

**Acceptance Scenarios**:

1. **Given** uma RR com pré-requisitos do projeto completos e um recurso compatível livre nas datas, **When** o simulador roda dentro do horário da automação, **Then** a RR fica "alocada", o recurso escolhido fica ocupado nas datas e a tentativa é gravada com sucesso.
2. **Given** uma RR de um projeto sem tier ou sem taxa de custo na região, **When** o simulador roda, **Then** a RR fica "bloqueada por pré-requisito" e a tentativa grava qual pré-requisito falta.
3. **Given** uma RR cujo papel, skill ou região não encontram nenhum recurso compatível (erro na RR ou skills desatualizados), **When** o simulador roda, **Then** a RR fica "falhou" e a tentativa grava a mesma mensagem genérica de "nenhum candidato".
4. **Given** uma RR com recursos compatíveis, mas nenhum livre nas datas, **When** o simulador roda, **Then** a RR fica "falhou" com a mesma mensagem genérica de "nenhum candidato".
5. **Given** um horário simulado fora do horário da automação, **When** uma tentativa ocorre, **Then** a RR fica "falhou" e a tentativa é gravada com a mesma mensagem genérica de "nenhum candidato" e com o horário da tentativa, que é o sinal que permite à IA distinguir esta causa.
8. **Given** uma RR que acabou de ficar pronta para alocação, **When** o PM a salva, **Then** o simulador faz uma tentativa no horário real do salvamento, sem esperar uma rodada.
6. **Given** a falha da plataforma ativada para um período, **When** o simulador roda nesse período, **Then** todas as tentativas do período falham com a mesma mensagem técnica, independentemente dos dados da RR.
7. **Given** uma RR que já falhou, **When** ela é tentada de novo, **Then** a nova tentativa é gravada sem apagar as anteriores, e o estado da RR passa a refletir a tentativa mais recente.

---

### User Story 3 - Carregar a carteira sintética de demonstração (Priority: P2)

O POD carrega e recria, quando quiser, um conjunto de dados sintéticos com PMs, projetos, RRs internas, recursos com skills e agenda, cobrindo as 6 causas de falha e casos de sucesso, e cada RR traz a causa esperada como gabarito.

**Why this priority**: Sem dados, não há demonstração nem eval. É P2 porque pode começar com um conjunto mínimo e crescer.

**Independent Test**: Recriar os dados duas vezes seguidas produz o mesmo conjunto, e cada uma das 6 causas aparece em ao menos uma RR.

**Acceptance Scenarios**:

1. **Given** um ambiente vazio, **When** o POD carrega os dados sintéticos, **Then** existem ao menos 2 PMs, cada um com RRs em mais de um projeto, e ao menos uma RR para cada uma das 6 causas.
2. **Given** dados já carregados, **When** o POD recria o conjunto, **Then** o resultado é idêntico ao anterior, sem duplicar registros.

---

### Edge Cases

- Mais de um recurso compatível e livre: o simulador escolhe por uma regra fixa e documentada (por exemplo, o skill atualizado mais recentemente e, no empate, o menor identificador), para manter o determinismo.
- RR com data de início no passado ou com fim antes do início: não é alocada; é uma falha do tipo "erro na RR" e grava a mesma mensagem genérica.
- Duas RRs disputando o mesmo recurso nas mesmas datas na mesma rodada: a ordem de processamento é fixa (dias até o início e, no empate, o identificador), e a segunda pode falhar por falta de agenda.
- Uma RR alocada que é alterada depois (por exemplo, nas datas): volta a ficar pronta para alocação, e o simulador faz uma nova tentativa ao salvar.
- Carteira vazia: a lista mostra um estado vazio explicativo, sem erro.
- Carteira com 200 RRs: a lista continua utilizável (ver SC-003).

## Requirements *(mandatory)*

### Functional Requirements

**Simulador (RF10)**

- **FR-001**: O simulador MUST fazer uma tentativa quando uma RR interna fica pronta para alocação, no horário real em que ela é salva; o POD MUST poder também executar uma rodada sobre todas as RRs prontas, com um horário simulado informado ou o horário atual.
- **FR-002**: O simulador MUST aplicar as checagens em ordem fixa: horário da automação, disponibilidade da plataforma, pré-requisitos do projeto (tier e taxa de custo na região), recursos compatíveis (papel, skill e região) e agenda livre nas datas.
- **FR-003**: O simulador MUST ser determinístico: os mesmos dados e o mesmo horário simulado produzem o mesmo resultado em qualquer execução.
- **FR-004**: O simulador MUST gravar cada tentativa com data e hora, resultado, mensagem e, em caso de sucesso, o recurso alocado, sem apagar tentativas anteriores.
- **FR-005**: As falhas por erro na RR, skills desatualizados e falta de agenda MUST gravar a **mesma mensagem genérica** de "nenhum candidato", como na operação relatada nas entrevistas; distinguir essas causas é o papel da IA (spec 003).
- **FR-006**: A ausência de pré-requisito do projeto MUST levar ao estado "bloqueada por pré-requisito" e gravar qual pré-requisito falta.
- **FR-007**: O sistema MUST permitir ativar e desativar uma falha da plataforma para um período; nesse período, toda tentativa falha com a mesma mensagem técnica.
- **FR-008**: O sistema MUST permitir pedir uma nova tentativa para uma única RR, usada pela ação "trocar as datas e tentar de novo" da spec 004.
- **FR-009**: O horário da automação MUST ser configurável, sem alterar código.
- **FR-010**: Fora do horário da automação, o simulador MUST gravar a tentativa como falha, com a mesma mensagem genérica de "nenhum candidato" e o horário da tentativa.

**Lista de RRs (RF2)**

- **FR-011**: O PM MUST ver uma lista das RRs internas da própria carteira com: projeto, papel, skill pedido, datas, dias até o início, estado da alocação, data da última tentativa e mensagem da última tentativa.
- **FR-012**: O PM MUST poder filtrar a lista por estado da alocação: alocada, falhou, não tentada, bloqueada por pré-requisito e escalada ao RM (estado criado pela [spec 004](../004-acoes-diretas/spec.md)).
- **FR-013**: A lista MUST vir ordenada por dias até o início, das RRs mais próximas para as mais distantes.
- **FR-014**: O PM MUST ver só as RRs da própria carteira (RNF3); o acesso à lista é concedido por um conjunto de permissões do app.
- **FR-015**: A lista MUST incluir só RRs internas; RRs de parceiro ficam fora do MVP.

**Dados sintéticos**

- **FR-016**: O POD MUST poder carregar e recriar um conjunto de dados sintéticos de forma idempotente, cobrindo as 6 causas de falha e casos de sucesso.
- **FR-017**: Cada RR sintética MUST registrar a causa esperada (gabarito), visível só para o POD, e nunca para o PM nem para a IA.

### Key Entities

- **Projeto**: pertence a um PM; tem tier e taxa de custo por região (os pré-requisitos).
- **RR (requisição de recurso) interna**: pertence a um projeto; tem papel, skill pedido, região, datas de início e fim, estado da alocação e, nos dados sintéticos, a causa esperada.
- **Tentativa de alocação**: pertence a uma RR; tem data e hora, resultado, mensagem e, se houve sucesso, o recurso alocado.
- **Recurso**: tem papel, região, skills e a data da última atualização dos skills.
- **Agenda do recurso**: períodos em que o recurso está ocupado.
- **Configuração da automação**: horário em que a automação roda e períodos de falha da plataforma.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos cenários sintéticos terminam no estado e com a mensagem previstos no gabarito, e duas rodadas seguidas nos mesmos dados dão resultados idênticos.
- **SC-002**: Cada uma das 6 causas de falha do AI Canvas é reproduzida por ao menos um cenário.
- **SC-003**: Para uma carteira de 200 RRs, o PM vê a lista e aplica um filtro em até 3 segundos.
- **SC-004**: Nenhum PM consegue ver uma RR de outra carteira, o que é verificado com ao menos 2 PMs nos dados.
- **SC-005**: O PM chega às RRs que falharam em no máximo 1 clique a partir da lista (o filtro), o que contribui para a meta de 2 a 3 cliques do PRD.

## Assumptions

- Não existe automação real no MVP; o simulador a substitui (decisão do POD, 2026-12-05).
- As mensagens gravadas imitam o comportamento relatado (genéricas ou técnicas), mas são textos sintéticos escritos pelo POD.
- Além do disparo ao salvar a RR, a rodada é disparada pelo POD na demonstração e no eval; se haverá também um agendamento é decisão do plano (checkpoint 04).
- "Pronta para alocação" significa uma RR interna, não alocada, com datas preenchidas; o detalhe fica para o plano.
- A falha da plataforma é ativada manualmente pelo POD para simular o cenário relatado nas entrevistas.
- A lista desta spec é a mesma que a spec 002 coloca na visão unificada; aqui interessam só o estado, o filtro e a ordem.
- Os indicadores da carteira são da spec 002, e o diagnóstico da IA é da spec 003.
