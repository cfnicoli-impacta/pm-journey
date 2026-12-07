# Síntese das entrevistas (rodada 1)

> **Fontes:** [entrevista 01](entrevista-01.md) e [entrevista 02](entrevista-02.md), ambas assíncronas, em 2026-12-02.
> **Limites:** 2 entrevistados, um deles ponto de apoio dos outros PMs (não é PM típico). A mensagem 2 (confiança na IA) só teve resposta parcial de um deles. Cliques e telas não foram informados.
> **Status:** decidido. Em 2026-12-05 o POD aceitou o reposicionamento da IA para o diagnóstico da falha, manteve cliques como métrica principal e rebaixou o RF6 para Could (ver o [diário do checkpoint 02](../../diario/checkpoint-02.md)).

## Situação das hipóteses

| Hipótese do checkpoint 01 | Resultado | Evidência |
|---|---|---|
| Dor 1: visibilidade fragmentada | **Parcialmente confirmada** | A visão atual é por projeto; o entrevistado 01 valorizou a consolidação **por PM**. O entrevistado 02 prefere controle manual |
| Dor 2: problemas descobertos tarde | **Refutada** | Os dois percebem a falha na hora, porque esperam a alocação imediata |
| Dor 3: automação falha em silêncio | **Reformulada** | A falha não é silenciosa, é **opaca**: o PM não sabe a causa e depende de um ponto de apoio e de chamados para TI |
| Dor 4: cobrança manual do gestor da viagem | **Não confirmada** | Nenhum dos dois viu viagem recusada. Um acha a aprovação lenta; o outro não vê risco por causa da aprovação automática |
| Dor 5: começar sem recurso | **Não confirmada** | Nenhum relato; o risco citado é reagendar com o cliente |
| Métrica principal: 10 a 12 cliques por ação | **Sem dado** | Não informado. O esforço relatado está na investigação e na espera, não na navegação |
| IA prioriza a carteira por risco combinado (P1) | **Fraca** | O PM raramente tem várias falhas ao mesmo tempo; quando tem, é problema geral, e a ação é um chamado único |

## Dor que emergiu

**Diagnosticar por que a alocação automática falhou.** As causas possíveis citadas foram:

- erro do PM ao criar a RR;
- skills desatualizados dos recursos;
- recursos sem agenda nas datas;
- pré-requisito do projeto que o PM não consegue corrigir (tier);
- a automação rodando fora do horário comercial;
- falha da própria plataforma.

Hoje, o caminho para descobrir a causa é:

1. Pedir ao ponto de apoio.
2. Clonar a RR para testar.
3. Abrir um chamado para TI (no relato mais recente, cerca de 2 dias até resolver).
4. Se houver urgência, mandar a RR para alocação manual pelo RM, que a empresa quer evitar.

Frequência declarada: cerca de 15% das alocações falham (entrevista 02).

## Gabarito parcial do eval (O6)

| Cenário | Ordem do PM | Observação para o eval |
|---|---|---|
| A | A2 primeiro | Coincide com a hipótese: início em 3 dias e viagem recusada |
| B | B1, depois B3 | O PM priorizou a RR **não tentada** com a data mais próxima, não a que falhou |
| C | C2 primeiro; C3 sem problema | Confirma a regra da aprovação automática: viagem pendente **não** é risco. C1 foi considerada mal definida ("pendente de quê?") |

## Recomendação do agente (aceita pelo POD em 2026-12-05)

**Reposicionar a IA de "priorizar a carteira" para "diagnosticar a falha da alocação e recomendar a próxima ação".**

Para cada RR cuja alocação falhou, a IA cruzaria os sinais disponíveis (os campos da RR, o tier do projeto, a agenda e os skills dos recursos compatíveis, o horário da tentativa e outras RRs que falharam no mesmo período). A partir disso, ela diria a **causa provável** e a ação:

- corrigir a RR;
- trocar as datas;
- abrir um chamado com a evidência pronta;
- escalar ao RM.

Ao identificar o mesmo padrão em várias RRs, ela indicaria um **problema geral** e recomendaria um chamado único.

Por que essa recomendação:

- **É a dor que os dois relataram**, de forma espontânea. A priorização da carteira não apareceu.
- **Responde à dúvida de a IA ser só "enfeite".** Diagnosticar a causa a partir de sinais heterogêneos e explicá-la em linguagem natural é algo que uma regra fixa não faz bem. Já ordenar por dias até o início, uma regra resolve.
- **Mantém o que já foi decidido.** A visão consolidada por PM (RF1), "a IA só recomenda" (RF5) e o eval com gabarito continuam valendo. O gabarito passa a ser "causa e ação esperadas" para cada caso sintético.

O que sairia do MVP ou perderia prioridade:

- o acompanhamento da viagem (RF6);
- a dor "descoberto tarde".

A métrica principal (cliques) precisaria ser revista: o tempo até resolver a falha parece mais fiel à dor do que o número de cliques.

## Próximos passos sugeridos

1. **POD decide** se aceita o reposicionamento e registra no diário do checkpoint 02.
2. **Acompanhamento** com o entrevistado 01: as 3 perguntas de confiança na IA, agora sobre o diagnóstico.
3. **Acompanhamento** com o entrevistado 02: com que frequência a causa da falha é erro do PM e com que frequência é a plataforma, e a mensagem 2.

> **Atualização (2026-12-07):** os passos 2 e 3 não serão feitos. O POD vai inferir a solução com base na própria experiência, e a validação passa para o teste do protótipo (checkpoint 03). Ver o [diário do checkpoint 02](../../diario/checkpoint-02.md#4-onde-o-pod-interveio).
4. Se o reposicionamento for aceito: atualizar Lean Canvas, hipótese, PRD e o roteiro do grill, e montar os cenários do eval por causa da falha.
