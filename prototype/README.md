# Protótipo (checkpoint 03)

Protótipo navegável do PM Journey, para testar o **fluxo** com 2 ou mais PMs antes de escrever o produto em LWC. Os dados são **100% sintéticos** e a IA é **simulada**.

## Como abrir

Abra `index.html` no navegador, com um duplo clique. Não precisa de servidor, de build nem de instalação.

- **Painel do POD (moderador):** botão no rodapé, atalho `Alt+P` ou `index.html?pod`. Os cliques dentro do painel não entram na medição.
- **Data simulada:** segunda-feira, 11/01/2027, às 10:12. Com a data fixa, o teste se repete igual com qualquer participante.
- **Restaurar dados iniciais:** no painel do POD, entre um participante e outro. Recarregar a página tem o mesmo efeito. Os registros da medição ficam guardados no navegador até alguém apagá-los.

## Por que HTML + JS separado, e não LWC

Decisão do POD em 2026-12-22, seguindo a recomendação do agente:

- os PMs abrem o arquivo no navegador, sem org, login nem permission set;
- uma mudança de fluxo leva segundos, sem deploy;
- o protótipo não antecipa Apex, modelo de dados nem o design system, que é decidido por ADR depois do teste.

**A fonte de verdade para o LWC continua sendo a spec, não o protótipo.** O que o teste mudar no fluxo volta para as specs 001 a 004. Depois do checkpoint 03, o protótipo fica congelado como evidência.

O layout parte de um protótipo anterior do POD, que fica só na máquina local e não entra no repositório por conter nomes internos. Do material original, aproveitamos apenas o padrão de layout: faixa de resumo, cartões de indicadores, lista com ação na linha e fila lateral.

O estilo é **neutro e funcional**, para o texto ficar legível durante o teste. **Não é o design system do produto.** Os estados sempre aparecem com texto, e não só com cor.

## O que cada parte cobre

| Parte da tela | Spec | Critérios principais |
|---|---|---|
| Faixa de resumo e 5 indicadores clicáveis | [002](../docs/specs/002-visao-unificada/spec.md) | FR-002, FR-004 (segundo clique limpa), FR-006, SC-002, SC-006 |
| Lista de RRs: estado, última tentativa, mensagem, ordem por dias até o início, filtros por projeto e estado | [001](../docs/specs/001-simulador-alocacao/spec.md), [002](../docs/specs/002-visao-unificada/spec.md) | 001: FR-011 a FR-013; 002: FR-003, FR-005 |
| Causa e ação na própria linha; justificativa e evidência no detalhe | [003](../docs/specs/003-diagnostico-ia/spec.md) | FR-001 a FR-006, US2 (IA indisponível) |
| Duas causas possíveis, sem nível de confiança | [003](../docs/specs/003-diagnostico-ia/spec.md) | FR-004 |
| Bloqueadas por pré-requisito: regra fixa, sem IA | [003](../docs/specs/003-diagnostico-ia/spec.md) | FR-005 |
| 4 ações, com a recomendada em destaque e confirmação | [004](../docs/specs/004-acoes-diretas/spec.md) | FR-001 a FR-003, SC-001 |
| Corrigir a RR, com o campo apontado pela evidência em destaque | [004](../docs/specs/004-acoes-diretas/spec.md) | US2, FR-004 |
| Sugestão de datas, outras datas ou nova tentativa com as mesmas datas | [004](../docs/specs/004-acoes-diretas/spec.md) | US3, FR-005, FR-006 |
| Escalar ao RM com o diagnóstico anexado, e desfazer | [004](../docs/specs/004-acoes-diretas/spec.md) | US4, FR-007, FR-008 |
| Texto do chamado por modelo fixo, com cópia | [004](../docs/specs/004-acoes-diretas/spec.md) | US5, FR-009 |
| Cliques, tempo e "seguiu a recomendação" por ação | [004](../docs/specs/004-acoes-diretas/spec.md) | US6, FR-013 |
| Simulador determinístico: horário, plataforma, pré-requisitos, compatíveis e agenda | [001](../docs/specs/001-simulador-alocacao/spec.md) | FR-002 a FR-010 (no painel do POD) |
| Isolamento entre carteiras (trocar o PM no painel) | [001](../docs/specs/001-simulador-alocacao/spec.md), [002](../docs/specs/002-visao-unificada/spec.md) | 001: FR-014, SC-004 |

**Fora do protótipo:** IA real, eval, permissões, persistência e o volume de 200 RRs. Tudo isso entra no MVP (checkpoints 04 e 05).

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da tela |
| `css/prototipo.css` | Estilo neutro |
| `js/dados.js` | Carteiras, projetos, recursos e RRs sintéticos, com o gabarito de cada RR |
| `js/simulador.js` | Simulador determinístico da automação e sugestão de datas |
| `js/diagnostico.js` | Diagnóstico simulado, que imita a IA com regras sobre os mesmos sinais do AI Canvas |
| `js/medicao.js` | Contagem de cliques, tarefas do teste e exportação em CSV |
| `js/app.js` | Renderização, filtros, detalhe, ações e painel do POD |

## Cenários dos dados

| RR | Projeto | Causa (gabarito) | Ação recomendada |
|---|---|---|---|
| RR-1001 | Atlas | Sem agenda nas datas | Trocar as datas (há sugestão) |
| RR-1002 | Atlas | Erro na RR (skill incoerente com o papel) | Corrigir a RR |
| RR-1003 | Boreal | Skills desatualizados | Escalar ao RM |
| RR-1004 | Delta | Pré-requisito: tier ausente | Preparar o chamado |
| RR-1005 | Cobalto | Pré-requisito: sem taxa de custo na região | Preparar o chamado |
| RR-1006 | Cobalto | Fora do horário da automação | Tentar de novo no horário |
| RR-1007, RR-1008 | Boreal, Atlas | Falha da plataforma | Preparar o chamado |
| RR-1009 | Cobalto | Duas causas: sem agenda **ou** skills desatualizados | Trocar as datas (sem sugestão no horizonte) ou escalar ao RM |
| RR-1011 | Boreal | Já escalada ao RM | Desfazer, se quiser |
| RR-1015 | Atlas | Não tentada: datas incompletas | Completar a RR |
| RR-2001 a RR-2003 | Estrela | Carteira de outro PM, para testar o isolamento | — |

O roteiro do teste está em [docs/produto/discovery/roteiro-teste-prototipo.md](../docs/produto/discovery/roteiro-teste-prototipo.md).
