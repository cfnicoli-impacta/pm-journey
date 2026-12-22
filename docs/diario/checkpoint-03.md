# Diário agêntico: checkpoint 03 (Protótipo)

**Período:** a partir de 2026-12-22
**Fase AI-DLC:** Construction
**Entrega mínima:** telas HTML testadas com 2 ou mais usuários, design system escolhido (ADR) e diário #1

> Este diário registra o que o agente fez, onde errou e onde o POD interveio. Cada membro completa as seções marcadas com _(POD)_ com o que viveu. O agente não inventa intervenções nem motivos.

## 1. O que o agente fez

| Data | Entrega | PR |
|---|---|---|
| 2026-12-22 | Levantamento do que o checkpoint 03 exige (slides 32, 52, 53 e 72 da Aula 01) e das validações que o checkpoint 02 adiou para o teste do protótipo | — |
| 2026-12-22 | Protótipo navegável em `prototype/` (HTML + JS, sem dependências), a partir das specs 001 a 004: visão unificada, lista por estado, diagnóstico simulado, as 4 ações, simulador determinístico e medição de cliques por tarefa | _(este PR)_ |
| 2026-12-22 | Roteiro do teste com os PMs: linha de base do fluxo atual, 8 tarefas, perguntas sobre o mapa de causa para ação e critérios de invalidação da hipótese | _(este PR)_ |
| 2026-12-22 | Teste automatizado do protótipo, fora do repositório: os 16 cenários sintéticos conferidos contra o gabarito e os fluxos de ação simulados num navegador sem interface | — |

## 2. Decisões do POD

| Data | Decisão | Onde está registrada |
|---|---|---|
| 2026-12-22 | Protótipo em **HTML + JS separado**, e não em LWC, para os PMs abrirem sem org e para o fluxo mudar sem deploy. Seguiu a recomendação do agente | [prototype/README.md](../../prototype/README.md#por-que-html--js-separado-e-não-lwc) |
| 2026-12-22 | O protótipo parte de um protótipo anterior do POD, guardado só na máquina local. As imagens tinham nomes internos e não entram no repositório: do material, só o padrão de layout foi aproveitado | [prototype/README.md](../../prototype/README.md#por-que-html--js-separado-e-não-lwc) |

## 3. Onde o agente errou

| Erro | Como foi percebido | O que mudou |
|---|---|---|
| A checagem de agenda do simulador ignorava os períodos sem RR associada, e duas RRs foram alocadas a recursos ocupados | O teste automatizado conferiu os cenários contra o gabarito antes do PR | A checagem passou a considerar a agenda fixa do recurso. Conferir o simulador contra o gabarito virou passo obrigatório antes de mudar os dados |
| O diálogo do chamado fechava mesmo quando a cópia automática falhava, e o PM ficava sem o texto | Revisão do fluxo de exceção da spec 004 | O diálogo agora fica aberto, com o texto selecionado para a cópia manual |
| A coluna do gabarito, que só o POD deve ver (spec 001, FR-017), aparecia para o PM | Captura de tela do protótipo | Uma regra de CSS faz o atributo `hidden` sempre prevalecer |

## 4. Onde o POD interveio

| Intervenção | Motivo | Resultado |
|---|---|---|
| O agente recomendou um protótipo **sem estilo**, como pede a Aula 01, e o POD liberou melhorar o design. O agente aplicou um estilo neutro, que não é o design system | _(POD)_ | Estilo só para legibilidade. O design system continua para o ADR, depois do teste |

## 5. Aprendizados que vão para o AGENTS.md

_(a definir ao fechar o checkpoint)_

## 6. Pendências do checkpoint

- [x] Protótipo navegável a partir das histórias
- [x] Roteiro do teste
- [ ] Teste com os 2 PMs, com os registros anonimizados em `docs/produto/discovery/`
- [ ] Síntese do teste e ajustes no PRD, nas specs, no AI Canvas e no gabarito do eval
- [ ] ADR do design system (candidato: SLDS) e a regra correspondente no AGENTS.md
- [ ] Atualizar a tabela de stack da constitution com o design system
- [ ] Aprendizados no AGENTS.md
- [ ] Tag `checkpoint-03`
