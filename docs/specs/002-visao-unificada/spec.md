# Feature Specification: Visão unificada da carteira do PM

**Feature Branch**: `docs/specs-001-002`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "Visão inicial unificada por PM (RF1): indicadores da carteira e a lista de todas as RRs internas de todos os projetos do PM numa única tela, conforme docs/produto/prd.md e docs/produto/moscow.md."

> **Origem:** [PRD](../../produto/prd.md) (RF1, RNF1, RNF3, RNF6), [MoSCoW](../../produto/moscow.md) e [entrevista 01](../../produto/discovery/entrevista-01.md) ("consolidado por PM, e não por projeto").
> **Depende de:** [spec 001](../001-simulador-alocacao/spec.md), que gera os estados da alocação e a lista.
> **Confidencialidade:** todos os dados são sintéticos (AGENTS.md, seção 1).

## Clarifications

### Session 2026-12-07

- Q: O indicador "com falha" deve somar as RRs "bloqueadas por pré-requisito"? → A: Não; "bloqueadas por pré-requisito" ganha um indicador separado (decisão do POD, diferente da recomendação do agente).
- Q: Como o indicador "começam na semana" deve contar as RRs? → A: RRs não alocadas com início de hoje até daqui a 7 dias.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver a carteira inteira numa única tela (Priority: P1)

O PM abre o app e cai direto numa tela que reúne os indicadores da carteira (alocadas, com falha, bloqueadas por pré-requisito, não tentadas e que começam nos próximos 7 dias) e a lista de todas as suas RRs internas, de todos os projetos, sem abrir projeto por projeto.

**Why this priority**: Hoje a visão é por projeto, e o PM precisa abrir cada um (entrevista 01). Esta tela é onde o diagnóstico da IA vai aparecer (spec 003) e de onde partem as ações (spec 004).

**Independent Test**: Com um PM que tem RRs em 3 ou mais projetos, abrir o app e conferir que os indicadores batem com a contagem dos dados e que a lista mostra as RRs de todos os projetos, sem nenhuma navegação adicional.

**Acceptance Scenarios**:

1. **Given** um PM com RRs internas em vários projetos e estados, **When** ele abre o app, **Then** vê os indicadores e a lista de todas as suas RRs internas numa única tela, sem abrir cada projeto.
2. **Given** a tela aberta, **When** o PM confere os indicadores, **Then** cada indicador mostra a contagem correta da própria carteira: alocadas; com falha; bloqueadas por pré-requisito; não tentadas; e não alocadas que começam nos próximos 7 dias.
3. **Given** a lista com RRs de vários projetos, **When** o PM olha uma RR, **Then** vê a qual projeto ela pertence.

---

### User Story 2 - Ir do indicador às RRs com um clique (Priority: P1)

O PM clica num indicador, por exemplo "com falha", e a lista passa a mostrar só as RRs daquele indicador. Um segundo clique no mesmo indicador, ou em "limpar filtro", volta à lista completa.

**Why this priority**: Este é o primeiro clique da meta de 2 a 3 cliques do PRD: da tela inicial às RRs que precisam de ação.

**Independent Test**: Clicar em cada indicador e conferir que a lista mostra exatamente as RRs contadas nele.

**Acceptance Scenarios**:

1. **Given** a tela inicial, **When** o PM clica no indicador "com falha", **Then** a lista mostra só as RRs cuja última tentativa falhou, ordenadas pelos dias até o início; o indicador "bloqueadas por pré-requisito" funciona do mesmo jeito para as bloqueadas.
2. **Given** um indicador selecionado, **When** o PM o clica de novo ou limpa o filtro, **Then** a lista volta a mostrar a carteira inteira.
3. **Given** um indicador com contagem zero, **When** o PM o clica, **Then** a lista mostra um estado vazio explicativo, e não um erro.

---

### User Story 3 - Filtrar por projeto (Priority: P2)

O PM filtra a lista por um projeto, quando quer olhar um projeto específico, sem sair da visão unificada.

**Why this priority**: Útil, mas o valor central é a visão consolidada; o filtro por projeto é conforto.

**Independent Test**: Filtrar por um projeto e conferir que só aparecem RRs dele, e que os indicadores continuam mostrando a carteira inteira.

**Acceptance Scenarios**:

1. **Given** a tela inicial, **When** o PM filtra por um projeto, **Then** a lista mostra só as RRs desse projeto, e os filtros por projeto e por indicador podem ser combinados.

---

### Edge Cases

- PM sem nenhuma RR interna: indicadores zerados e um estado vazio que explica que não há RRs na carteira.
- PM com 200 RRs: a tela continua dentro do tempo do SC-001.
- Usuário sem o conjunto de permissões do app: não acessa a tela, e recebe uma mensagem de acesso negado sem dados.
- RR que começa hoje ou cujo início já passou e ainda não foi alocada: entra no indicador "começa nos próximos 7 dias" e aparece no topo da ordem.
- Os dados mudam com a tela aberta (por exemplo, por uma rodada do simulador): a tela mostra os dados do momento em que foi aberta; a atualização automática é RF7 (Could) e fica fora desta spec.
- Falha ao carregar os indicadores: a lista continua disponível, e a área dos indicadores mostra o erro.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O app MUST abrir na visão unificada da carteira do PM conectado.
- **FR-002**: A visão MUST mostrar 5 indicadores da carteira: alocadas; com falha; bloqueadas por pré-requisito; não tentadas; e não alocadas com início de hoje até daqui a 7 dias.
- **FR-003**: A visão MUST mostrar a lista de todas as RRs internas da carteira, de todos os projetos do PM, com a coluna do projeto, reaproveitando a lista da spec 001.
- **FR-004**: Clicar num indicador MUST filtrar a lista pelas RRs daquele indicador; clicar de novo ou limpar o filtro MUST voltar à lista completa.
- **FR-005**: O PM MUST poder filtrar a lista por projeto, de forma combinável com o filtro por indicador.
- **FR-006**: Os indicadores MUST sempre refletir a carteira inteira, independentemente dos filtros da lista.
- **FR-007**: A visão MUST mostrar só dados da carteira do PM conectado (RNF3) e só para usuários com o conjunto de permissões do app.
- **FR-008**: A visão MUST mostrar os dados assim que carregam, sem esperar nenhum processamento da IA (RNF1); a área do diagnóstico é da spec 003.
- **FR-009**: A visão MUST atender a WCAG AA (RNF6): navegável por teclado, indicadores e estados com texto e não só com cor, e contraste adequado.
- **FR-010**: Toda área da tela MUST ter um estado vazio e um estado de erro explicativos.

### Key Entities

- **PM**: o usuário conectado; é o dono dos projetos da carteira.
- **Carteira**: o conjunto das RRs internas de todos os projetos do PM.
- **Indicador**: uma contagem da carteira por critério fixo (FR-002), que também funciona como filtro.
- **RR interna** e **Projeto**: como definidos na [spec 001](../001-simulador-alocacao/spec.md#key-entities).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Para uma carteira de até 200 RRs, os indicadores e a lista aparecem em até 3 segundos, sem esperar a IA; com o diagnóstico, a visão completa cumpre os 10 segundos do RNF1 (spec 003).
- **SC-002**: O PM chega às RRs de um indicador que precisa de ação (com falha ou bloqueadas) em 1 clique a partir da tela inicial.
- **SC-003**: Os 5 indicadores batem 100% com a contagem dos dados sintéticos, em todos os cenários de teste.
- **SC-004**: Nenhum PM vê dados de outra carteira, o que é verificado com ao menos 2 PMs.
- **SC-005**: A tela passa numa verificação automática de acessibilidade sem violações de nível AA.
- **SC-006**: No teste do protótipo (checkpoint 03), os PMs identificam as RRs com falha da carteira sem precisar de ajuda.

## Assumptions

- "Carteira" é o conjunto de projetos em que o usuário conectado é o PM responsável; a carteira de outros PMs (por exemplo, do ponto de apoio) fica fora do MVP.
- "Começam nos próximos 7 dias" conta a partir de hoje e inclui hoje; o indicador considera só RRs não alocadas, porque o objetivo é chamar atenção para o risco.
- O PRD previa 4 indicadores; o quinto ("bloqueadas por pré-requisito") separa as falhas que o PM não consegue corrigir sozinho, por decisão do POD em 2026-12-07.
- Atualização automática, alocadas recentemente e atividade recente são RF7 (Could) e ficam fora.
- A instrumentação de cliques e de tempo até a ação (RNF7) fica na spec 004, junto das ações.
- O design visual segue o design system definido por ADR no checkpoint 03.
