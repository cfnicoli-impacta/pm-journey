# Hipótese de valor

> **Origem:** grill do problema do checkpoint 01 (P4), a partir das decisões P1 a P3. Reescrita em 2026-12-05 com a [síntese das entrevistas](discovery/sintese-entrevistas.md).
> **Status:** a validar no teste do protótipo (checkpoint 03) e no MVP (checkpoint 05).

> **Acreditamos que** uma tela única por PM, em que a IA diagnostica por que a alocação automática de cada RR falhou e recomenda a próxima ação com a evidência,
> **para** Gerentes de Projetos (PM) que dependem de RRs internas,
> **vai gerar** menos esforço e menos dependência de um ponto de apoio, de chamados para TI e da alocação manual para resolver as falhas de alocação.
> **Saberemos que é verdade quando** o número de cliques para identificar a causa e executar a ação cair de 10 a 12 para 2 a 3, e a ação correta acontecer no mesmo dia útil da falha em pelo menos 80% das falhas (hoje, cerca de 2 dias quando depende de chamado).

## Como cada parte se conecta

| Parte | Decisão | Artefato |
|---|---|---|
| Solução: diagnosticar e explicar | Reposicionamento de P1 (POD, 2026-12-05) | [Lean Canvas](lean-canvas.md#3-proposta-de-valor-única) |
| Solução: só recomendar | P2: o PM executa, a IA não | [PRD](prd.md#3-requisitos-funcionais) |
| Métricas | P3, mantida: cliques (principal); tempo da falha até a ação (complementar) | [PRD](prd.md#6-métricas-de-sucesso) |

**Ordem de validação (P9):** primeiro com o PM, persona do MVP; o RM fica para depois do MVP, porque a visão do RM (RF8 do PRD) ficou como Won't.

## Como invalidar

A hipótese é **falsa** se, no teste do protótipo (checkpoint 03) ou do MVP (checkpoint 05):

- o fluxo continuar exigindo mais de 3 cliques para a ação mais comum; ou
- os PMs não confiarem no diagnóstico e continuarem acionando o ponto de apoio ou abrindo chamado antes de seguir a ação recomendada; ou
- no eval, a causa indicada pela IA divergir do gabarito com frequência, o que indicaria que os sinais disponíveis não bastam para diagnosticar.
