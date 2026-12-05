# MoSCoW do MVP

> **Origem:** requisitos do [PRD](prd.md#3-requisitos-funcionais), [AI Canvas](ai-canvas.md) e decisões do POD de 2026-12-05.
> **Persona:** o MVP é desenhado para o **PM**. Todo Must responde à pergunta "sem isto, o PM consegue entender e resolver uma falha de alocação?".

## Regras usadas

- **Must:** sem ele, a hipótese de valor não pode ser testada no MVP (checkpoint 05).
- **Should:** importante e com evidência das entrevistas, mas o MVP testa a hipótese sem ele.
- **Could:** desejável; entra só se sobrar tempo depois dos Must e dos Should.
- **Won't (neste MVP):** decidido que fica de fora agora, com a condição para voltar registrada.

## Must

| ID | Requisito | Por que é Must |
|---|---|---|
| RF1 | Visão inicial unificada por PM: indicadores e lista de todas as RRs, sem abrir cada projeto | É onde o diagnóstico aparece; responde à visão "por projeto" relatada na entrevista 01 |
| RF2 | Lista de RRs internas com o estado da alocação automática e filtro por estado | Sem o estado da alocação, o PM não sabe quais RRs falharam |
| RF3 | Diagnóstico da falha pela IA: causa provável, evidência e ação recomendada | É a hipótese de valor |
| RF4 | Ações diretas: corrigir a RR, trocar as datas e tentar de novo, escalar ao RM, preparar o texto do chamado com a evidência | Cada ação corresponde a uma causa do diagnóstico; sem uma delas, uma causa fica sem ação. Mede a métrica principal (cliques) |
| RF5 | A IA só recomenda e nunca executa | Constitution, princípio VI |
| RF10 | **Simulador da automação de alocação:** serviço determinístico que tenta alocar a RR, checando pré-requisitos do projeto, skills, agenda e horário, e grava cada tentativa com a mensagem de erro | Gera as falhas que a IA diagnostica, dá efeito ao "tentar de novo" e serve de base para o diagnóstico por regras do eval |
| RNF1 a RNF7 | Desempenho, resiliência, segurança, LGPD, custo da IA, acessibilidade e observabilidade | Constitution e PRD. A RNF7 instrumenta as métricas que validam a hipótese |

## Should

| ID | Requisito | Por que não é Must |
|---|---|---|
| RF9 | Falha geral: agrupar RRs da carteira que falharam com o mesmo padrão e recomendar um chamado único | Apareceu nas duas entrevistas, mas o PM consegue resolver cada RR com o RF3; e, limitado à carteira de um PM (RNF3), o padrão aparece menos |

## Could

| ID | Requisito | Por que não é Should |
|---|---|---|
| RF6 | Lista de RRs aguardando aprovação de viagem, com risco só na recusa ou no início antes do fim do prazo | Nenhum PM entrevistado viu uma recusa; decisão do POD em 2026-12-05 |
| RF7 | Alocadas recentemente, atividade recente e atualização automática | Conforto; não muda o diagnóstico |

## Won't (neste MVP)

| Item | Por quê | Condição para voltar |
|---|---|---|
| RF8: visão do RM | O RM não foi entrevistado e o POD tem 2 pessoas; decisão do POD em 2026-12-05. No MVP, o RM recebe a RR escalada com o diagnóstico anexado, pelas telas padrão | Entrevistas com RMs e o MVP validado com os PMs |
| RRs de parceiro | Processo ainda não totalmente implementado na operação | Processo implementado e nova rodada de entrevistas |
| IA executar ações | Constitution, princípio VI | Eval alto e estável, e um ADR |
| Abrir o chamado automaticamente | Exige integração com serviço externo | Chamado se mostrar uma ação frequente no uso, e um ADR |
| Falha geral entre carteiras de PMs diferentes | Exige acesso acima da carteira do PM (RNF3) | Validação com o ponto de apoio e um ADR de acesso |
| IA antecipar a falha antes da tentativa | Difícil de provar com dados sintéticos | Histórico suficiente para o eval |
| Fluxo de aprovação de viagem | O MVP no máximo acompanha (RF6) | — |
| Integração com sistemas reais da empresa | Confidencialidade | Fora do projeto do bootcamp |

## Equilíbrio do MVP

O Must reúne 6 requisitos funcionais, e o RF10 (simulador) é o maior risco de tamanho: ele precisa ser **simples e determinístico**, só com as checagens das 6 causas do [AI Canvas](ai-canvas.md#1-por-que-ia). Se o plano (checkpoint 04) mostrar que o Must não cabe, o primeiro corte é simplificar o simulador, e não tirar uma ação do RF4.

## Ordem sugerida para as histórias (Spec Kit)

1. **RF10 + RF2:** o simulador gera as tentativas e a lista mostra o estado da alocação. Sem IA, já é um walking skeleton.
2. **RF1:** a visão unificada com os indicadores.
3. **RF3 + RF5:** o diagnóstico da IA, com o eval.
4. **RF4:** as ações diretas a partir do diagnóstico.
5. **RF9**, se houver tempo; depois os Could.
