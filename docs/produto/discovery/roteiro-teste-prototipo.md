# Roteiro do teste do protótipo (checkpoint 03)

> **Origem:** [hipótese](../hipotese.md#como-invalidar), [PRD](../prd.md#6-métricas-de-sucesso) e [specs 001 a 004](../../specs/), além das validações que o checkpoint 02 adiou para este teste ([diário](../../diario/checkpoint-02.md#4-onde-o-pod-interveio)).
> **Protótipo:** [prototype/](../../../prototype/README.md), com dados sintéticos e IA simulada.
> **Confidencialidade:** o PM não mostra nem descreve telas, nomes ou dados reais. As anotações usam códigos (P1, P2) e entram no repositório só anonimizadas (AGENTS.md, seção 1).

## 1. O que o teste precisa responder

| # | Pergunta | De onde veio | Onde a resposta entra |
|---|---|---|---|
| Q1 | Quantos cliques o PM leva hoje, no fluxo atual, para descobrir a causa de uma falha e agir? (linha de base) | [PRD](../prd.md#6-métricas-de-sucesso), sem dado nas entrevistas | PRD, seção 6 |
| Q2 | O PM conclui a ação recomendada em até 3 cliques? | Spec 004, SC-001; hipótese | PRD e hipótese |
| Q3 | O PM encontra as RRs com falha sem ajuda? | Spec 002, SC-006 | Spec 002 |
| Q4 | O PM concorda com o **mapa de causa para ação**? | Spec 003, FR-003 (hipótese do POD) | Spec 003 e gabarito do eval |
| Q5 | Com que **frequência** cada causa aparece no dia a dia? | Síntese das entrevistas | AI Canvas e distribuição dos casos do eval |
| Q6 | O PM confia no diagnóstico a ponto de agir sem acionar o ponto de apoio? | Hipótese ("como invalidar") | Hipótese |
| Q7 | Mostrar duas causas possíveis ajuda ou confunde? | Spec 003, FR-004 | Spec 003 |

## 2. Formato

- **Participantes:** os 2 PMs entrevistados no checkpoint 02 ([Lean Canvas](../lean-canvas.md), early adopters). Mais participantes são bem-vindos.
- **Duração:** cerca de 40 minutos por PM.
- **Papéis do POD:** um **moderador**, que lê as tarefas e opera o painel do POD, e um **anotador**, que registra falas e hesitações. Ninguém ajuda o PM durante a tarefa: se ele travar por mais de 1 minuto, o moderador pergunta "o que você esperava encontrar?" e marca "concluiu com ajuda".
- **Como o PM navega:** ele mesmo, no próprio navegador, com o arquivo do protótipo, ou controlando a tela do moderador. O protótipo não usa nenhum sistema nem dado da empresa.
- **Método:** pensar em voz alta. O PM narra o que procura e o que espera que aconteça.
- **Antes de cada participante:** no painel do POD, clicar em *Restaurar dados iniciais* e preencher o código do participante.

## 3. Parte 1: linha de base do fluxo atual (5 min, sem o protótipo)

> "Pense na última vez em que uma RR sua não foi alocada pela automação. Sem abrir nenhum sistema, me conte passo a passo o que você fez para descobrir o motivo e o que fez depois."

O anotador conta os passos e estima os cliques de cada um (abrir uma tela, filtrar, abrir um registro, pedir ajuda). Perguntas:

1. Quanto tempo passou entre a falha e a ação correta?
2. Você precisou acionar alguém (ponto de apoio, RM, TI)? Quem?
3. Isso é típico ou foi um caso fora do comum?

## 4. Parte 2: tarefas no protótipo (25 min)

O moderador escolhe a tarefa no painel, clica em **Iniciar tarefa** e lê o enunciado **sem dizer a causa**. A tarefa termina sozinha quando o PM conclui uma ação. Nas tarefas sem ação, o moderador clica em *Concluiu sem ajuda*, *Concluiu com ajuda* ou *Desistiu*.

| Tarefa | Enunciado lido ao PM | RR | O que se espera | Valida |
|---|---|---|---|---|
| **T1** | "Sem ajuda, diga quantas RRs da sua carteira falharam e qual delas começa primeiro." | — | 7 com falha; RR-1006 e RR-1007, em 13/01 | Q3 |
| **T2** | "A RR de Desenvolvedor do projeto Atlas que começa em 14/01 não foi alocada. Descubra por quê e resolva." | RR-1001 | Trocar as datas aceitando a sugestão; até 3 cliques | Q2, Q4 |
| **T3** | "A RR de Consultor Funcional do projeto Atlas que começa em 25/01 não foi alocada. Descubra por quê e resolva." | RR-1002 | Corrigir o skill e salvar | Q2, Q4 |
| **T4** | "Uma RR do projeto Delta está parada. Faça o que for preciso para destravá-la." | RR-1004 | Preparar o chamado e copiar o texto | Q2, Q4 |
| **T5** | "A RR de Analista de Dados do projeto Boreal não foi alocada. Descubra por quê e resolva." | RR-1003 | Escalar ao RM | Q2, Q4 |
| **T6** | "A RR de Arquiteto do projeto Cobalto não foi alocada. O que você faria? Faça." | RR-1009 | Escolher entre as duas causas; sem sugestão de datas | Q4, Q7 |
| **T7** | "A RR de Consultor Funcional do projeto Cobalto, no Brasil, não foi alocada. Descubra por quê e resolva." | RR-1006 | Tentar de novo com as mesmas datas | Q2, Q4 |
| **T8** *(se houver tempo)* | "Duas RRs falharam hoje entre 8h e 9h. Descubra por quê e resolva uma delas." | RR-1007 | Preparar o chamado citando as duas RRs | Q4 |

### Depois de cada tarefa (T2 a T8)

1. A causa que a tela mostrou faz sentido para você? *(concorda / em parte / não)*
2. Essa é a ação que você tomaria? Se não, qual seria?
3. Com que frequência você vê essa causa? *(nunca / algumas vezes por ano / todo mês / toda semana)*
4. Você agiria com base nesse diagnóstico sem confirmar com o ponto de apoio? Por quê?

**Só na T6:** você prefere ver as duas causas possíveis ou que a tela escolhesse uma? Qual das duas você investigaria primeiro?

## 5. Parte 3: fechamento (10 min)

1. Do que você sentiu falta na tela?
2. O que impediria você de usar isso no dia a dia?
3. Você usou mais a lista ou a fila "Precisam de ação"? Por quê?
4. A evidência mostrada foi suficiente para você confiar? Faltou algum dado?
5. De 0 a 10, quanto isso reduziria a sua dependência do ponto de apoio?

## 6. Mapa de causa para ação (Q4)

O anotador preenche com a reação de cada PM. Uma ação marcada "não" muda o FR-003 da spec 003 e o gabarito do eval.

| Causa | Ação do mapa (spec 003, FR-003) | P1 concorda? | P2 concorda? | Frequência P1 | Frequência P2 | Ação alternativa citada |
|---|---|---|---|---|---|---|
| Erro na RR | Corrigir a RR | | | | | |
| Skills desatualizados | Escalar ao RM, com o diagnóstico anexado | | | | | |
| Sem agenda nas datas | Trocar as datas e tentar de novo | | | | | |
| Pré-requisito do projeto ausente | Preparar o chamado com a evidência | | | | | |
| Fora do horário da automação | Tentar de novo dentro do horário | | | | | |
| Falha da plataforma | Preparar o chamado com a evidência | | | | | |

## 7. Critérios de leitura

| Resultado | Leitura |
|---|---|
| Ação recomendada em até 3 cliques em T2, T3, T4, T5 e T7 | Confirma a meta de cliques do PRD no fluxo |
| T1 concluída sem ajuda pelos 2 PMs | SC-006 da spec 002 atendido |
| Algum PM precisa de mais de 3 cliques na ação mais comum | **Invalida** a hipótese no fluxo atual: redesenhar antes do MVP |
| Algum PM diz que confirmaria com o ponto de apoio antes de agir, na maioria das tarefas | **Invalida** a parte de confiança da hipótese: rever a evidência mostrada |
| Discordância no mapa de causa para ação | Atualizar a spec 003 (FR-003) e o gabarito do eval antes do checkpoint 05 |

## 8. Registro dos resultados

- Um arquivo por participante, em `docs/produto/discovery/teste-prototipo-P1.md` (e P2), só com a versão anonimizada das falas e das respostas.
- O CSV do painel do POD (*Exportar CSV*) traz os cliques, o tempo, a ação e se ela era a recomendada. Ele contém só os dados sintéticos e os códigos dos participantes, e pode ser resumido no arquivo de cada participante.
- A síntese das duas sessões vai para `docs/produto/discovery/sintese-teste-prototipo.md`, com as mudanças que cada achado provoca no PRD, nas specs, no AI Canvas e no eval.
