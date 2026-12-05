# Roteiro de entrevista com PMs

Entrevista de discovery do checkpoint 02. É conduzida pelo Product Owner, com o outro membro do POD anotando. Para responder por chat, sem reunião, use a [versão assíncrona](roteiro-entrevista-async.md).

> **Escopo:** só **RRs internas**. O processo de RRs de parceiro ainda não está totalmente implementado e fica fora desta rodada de entrevistas.
> **Duração:** 30 minutos. **Participantes:** 1 ou 2 Gerentes de Projetos (PM), um por vez.
> **Confidencialidade:** as anotações brutas e qualquer gravação ficam **fora** do repositório. No repositório entra só o registro anonimizado (seção 6).

## 1. Objetivos

Cada pergunta do roteiro existe para alimentar um artefato. Se uma pergunta não serve a nenhum destes objetivos, ela sai.

| # | O que queremos sair sabendo | Alimenta |
|---|---|---|
| O1 | Se as **5 dores** do [Lean Canvas](../lean-canvas.md#1-problema) existem para esse PM, e qual dói mais | Evidências de discovery |
| O2 | **Quantos cliques e telas** o PM percorre hoje para identificar e executar uma ação sobre uma RR (meta: validar a estimativa de 10 a 12) | Métrica principal do [PRD](../prd.md#6-métricas-de-sucesso) |
| O3 | **Tempo de reação** hoje: quanto tempo passa entre uma RR entrar em risco e o PM agir | Métrica complementar |
| O4 | Com que frequência uma RR chega à data de início **sem confirmação** | Métrica de resultado |
| O5 | Quais **sinais** o PM olha para decidir o que fazer primeiro | "Com quais dados?" do AI Canvas |
| O6 | **Qual ação** um PM experiente toma em cenários concretos | Gabarito do eval (checkpoint 05) |
| O7 | Se o PM **confiaria** numa recomendação da IA, e em que condição | Risco de adoção; critério de invalidação da [hipótese](../hipotese.md) |

## 2. Regras para quem entrevista

- **Fatos do passado, não opiniões sobre o futuro.** Pergunte "conte a última vez que...", e não "você usaria...?". Opinião sobre um produto que ainda não existe não é evidência.
- **Não apresente a solução antes do bloco 5.** Se o PM vir o mock antes, ele passa a falar do mock, e não do problema.
- **Não conduza.** Evite perguntas que já tragam a resposta ("isso é difícil, né?"). Prefira "como foi?".
- **Peça para mostrar.** Se possível, o PM mostra na tela como faz hoje, e quem anota conta as telas e os cliques. Quem anota não registra nada do que aparece na tela, só as contagens.
- **Números são estimativas declaradas.** Registre "cerca de X, segundo o PM", nunca como medição.
- **Silêncio é bom.** Depois de cada pergunta, espere. A informação útil costuma vir depois da primeira resposta.

## 3. Antes da entrevista

- [ ] Explicar o objetivo: entender o processo de acompanhamento de RRs para um projeto do MBA, que é **genérico**.
- [ ] Pedir consentimento para anotar e explicar que **nada que identifique o PM, a empresa, clientes ou parceiros vai para o repositório**, que é público.
- [ ] Combinar se o PM vai compartilhar a tela. Se compartilhar, ninguém tira print nem grava.
- [ ] Ter à mão os 3 cenários do bloco 4, impressos ou numa tela à parte.

## 4. Roteiro (30 minutos)

### Bloco 1: contexto (3 min)

1. Quantos projetos e quantas RRs internas abertas você acompanha numa semana normal? *(ordem de grandeza)*
2. Quantas delas exigem deslocamento do recurso, mais ou menos?

### Bloco 2: a última vez que uma RR travou (10 min) → O1, O3, O4

3. **Conte a última vez que uma RR sua travou ou deu problema.** O que aconteceu?
   - Como você ficou sabendo? Quanto tempo depois de o problema começar?
   - O que você fez? Com quem falou? Por qual canal?
   - Quanto tempo levou até resolver?
   - O projeto começou com o recurso confirmado?
4. Isso é comum? Quantas vezes por mês acontece algo parecido?
5. Dessas situações, qual dá **mais trabalho** ou causa **mais prejuízo**?
   - Se o PM não citar alguma das 5 dores, pergunte por ela: pré-requisito faltando (taxa, tier), automação parada ou sem tentativa, viagem recusada, início próximo sem confirmação, cobrança manual do gestor da viagem.
   - Se o PM citar uma **viagem recusada**: o que aconteceu com a RR depois? *(hipótese a validar)*
6. Nos últimos meses, algum projeto começou **sem o recurso confirmado**? O que causou isso?

### Bloco 3: como é feito hoje (7 min) → O2, O5

7. **Me mostre como você descobre, hoje, quais RRs precisam de atenção.** *(com tela compartilhada, quem anota conta as telas e os cliques; sem tela, peça o passo a passo)*
8. Depois de achar a RR com problema, quantos passos até **executar** a ação? *(escalar ao RM, cobrar o aprovador, corrigir pré-requisito)*
9. Quando você tem várias RRs com problema ao mesmo tempo, **como decide qual atacar primeiro?** O que você olha?
   - Anote todos os **sinais** citados. Se faltar algum da lista, pergunte: dias até o início, tempo parada no status, número de tentativas da automação, viagem, pré-requisitos, prioridade do projeto ou do cliente.
10. Existe algum sinal que você **gostaria** de ver e hoje não consegue?

### Bloco 4: o que você faria primeiro? (6 min) → O6

Mostre um cenário de cada vez. Para cada um, pergunte: **"Qual RR você ataca primeiro, e o que faz com ela? Por quê?"** Anote a ordem, a ação e a justificativa com as palavras do PM.

Os cenários são **sintéticos**, só com RRs internas, montados a partir das situações já confirmadas no [roteiro do grill](../roteiro-grill.md#situações-em-que-o-pm-precisa-agir).

**Cenário A: sinais concorrentes**

| RR | Situação | Dias até o início |
|---|---|---|
| RR-A1 | Parada: taxa de custo ausente na região, 2ª tentativa | 25 |
| RR-A2 | Alocada; a viagem foi recusada pelo gestor | 3 |
| RR-A3 | Pronta para alocar há 5 dias, sem tentativa da automação | 40 |

**Cenário B: o problema que não grita**

| RR | Situação | Dias até o início |
|---|---|---|
| RR-B1 | Pronta para alocar há 2 dias, sem tentativa da automação | 12 |
| RR-B2 | Parada: o projeto não tem nível (tier) definido | 30 |
| RR-B3 | Processando há 3 dias, sem match em nenhum pool | 20 |

**Cenário C: dados incompletos**

| RR | Situação | Dias até o início |
|---|---|---|
| RR-C1 | Pendente; não se sabe quando foi a última tentativa da automação | 7 |
| RR-C2 | Pendente; o projeto não tem nível (tier) definido | 9 |
| RR-C3 | Alocada; não se sabe se exige deslocamento | 5 |

### Bloco 5: a ideia (4 min) → O7

Só agora, mostre o [mock de referência](../mock-referencia.html), em especial a aba "Predicted Actions".

11. Se uma tela sugerisse **a próxima ação para cada RR**, com o motivo, em que situação você **seguiria** a sugestão? E em que situação **não** seguiria?
12. O que essa sugestão precisaria mostrar para você confiar nela?
13. O que **não pode faltar** nessa tela? E o que é dispensável?

### Encerramento

14. Tem algo sobre esse processo que eu não perguntei e deveria ter perguntado?
- Agradeça e pergunte se o PM topa **testar o protótipo** no checkpoint 03 (a entrega pede 2 ou mais usuários).

## 5. Logo depois da entrevista (10 min, sem o PM)

O POD compara as anotações, ainda com a memória fresca, e preenche o registro anonimizado (seção 6). Divergências entre quem perguntou e quem anotou também são registradas.

## 6. Modelo de registro anonimizado

Criar um arquivo por entrevista em `docs/produto/discovery/entrevista-NN.md`. Antes do commit, o agente lista os termos que possam ser internos e o POD confirma (AGENTS.md, seção 1).

```markdown
# Entrevista NN

- **Data:** AAAA-MM-DD
- **Perfil:** PM, [tempo aproximado na função, ex.: "mais de 3 anos"]
- **Volume declarado:** ~N projetos, ~N RRs internas abertas por semana; ~X% exigem deslocamento

## Dores (O1)
| Dor | Apareceu? | Espontânea ou induzida? | Evidência (fato contado, anonimizado) |
|---|---|---|---|
| Visibilidade fragmentada | | | |
| Problemas descobertos tarde | | | |
| Automação falha em silêncio | | | |
| Cobrança manual | | | |
| Começar sem recurso | | | |

**A dor que mais pesa:** ...

## Linhas de base (O2 a O4), estimativas declaradas
- Cliques e telas para identificar e executar uma ação: ...
- Tempo de reação (do risco à ação): ...
- RRs que chegam ao início sem confirmação: ...

## Sinais usados para priorizar (O5)
- ...

## Cenários (O6)
| Cenário | Ordem escolhida | Ação | Justificativa (palavras do PM) |
|---|---|---|---|
| A | | | |
| B | | | |
| C | | | |

## Confiança na IA (O7)
- Seguiria quando: ...
- Não seguiria quando: ...
- Precisa mostrar: ...

## Surpresas e hipóteses novas
- ...
```

**O que nunca entra no registro:** nome ou cargo exato do PM, nomes de clientes, parceiros, sistemas, siglas internas, valores ou volumes reais do negócio, e prints da tela.
