# Diário agêntico: checkpoint 02 (Discovery e PRD)

**Período:** a partir de 2026-11-25
**Fase AI-DLC:** Inception
**Entrega mínima:** evidências de discovery, AI Canvas, MoSCoW, histórias com critérios Dado/Quando/Então e PRD v1

> Este diário registra o que o agente fez, onde errou e onde o POD interveio. Cada membro completa as seções marcadas com _(POD)_ com o que viveu. O agente não inventa intervenções nem motivos.

## 1. O que o agente fez

| Data | Entrega | PR |
|---|---|---|
| 2026-11-25 | Escopo do MVP restrito às RRs internas no PRD, no Lean Canvas, na hipótese e no roteiro do grill | #5 |
| 2026-11-26 | Regra da aprovação automática da viagem ao fim do prazo do gestor registrada nos artefatos de produto | #5 |
| 2026-11-26 | Roteiro de entrevista com PMs (ao vivo) e versão assíncrona para chat, com cenários sintéticos | #5 |
| 2026-12-04 | Leitura das respostas das entrevistas, recebidas como fotos, e registro anonimizado de cada uma; as fotos foram apagadas sem entrar no histórico | #5 |
| 2026-12-04 | Síntese das entrevistas contra as hipóteses, com a recomendação de reposicionar a IA | #5 |
| 2026-12-04 | `.gitignore` bloqueando a pasta de material bruto das entrevistas | #5 |
| 2026-12-05 | Reposicionamento aplicado ao PRD, ao Lean Canvas, à hipótese e ao roteiro do grill; criação deste diário | #6 |
| 2026-12-05 | Constitution v1.0.0 do Spec Kit, a partir do rascunho do `docs/workflow.md` e das decisões do POD sobre cobertura, eval e Flow | #7 |
| 2026-12-05 | AI Canvas com os blocos do slide 45 da Aula 01 e "onde a IA entra" (slide 18); a ferramenta da StartSe não pôde ser lida automaticamente | #8 |
| 2026-12-05 | MoSCoW do MVP, com o simulador da automação (RF10) e a ordem sugerida para as histórias | #9 |
| 2026-12-07 | Specs 001 (simulador e lista por estado) e 002 (visão unificada), com `/speckit-specify` e `/speckit-clarify`; as specs foram agrupadas em pares por PR, por causa do limite de 2 PRs abertos | #10 |
| 2026-12-07 | Specs 003 (diagnóstico da IA, com o mapa de causa para ação e o eval) e 004 (ações diretas, com o estado "escalada ao RM" e a instrumentação dos cliques) | #11 |
| 2026-12-07 | PRD v1: rastreabilidade de cada requisito para a sua spec, metas das métricas complementar e de resultado, e entidades do modelo de dados como entrada do plano | #12 |
| 2026-12-07 | Motivos das intervenções do POD registrados, validações movidas para o teste do protótipo e aprendizado do checkpoint incluído no AGENTS.md | _(este PR)_ |

## 2. Decisões do POD

| Data | Decisão | Onde está registrada |
|---|---|---|
| 2026-11-25 | MVP só com **RRs internas**; RRs de parceiro viram evolução futura, porque o processo ainda não está totalmente implementado | [PRD](../produto/prd.md#3-requisitos-funcionais) |
| 2026-11-26 | Aprovação de viagem: sem resposta do gestor no prazo, a viagem é aprovada automaticamente | [PRD](../produto/prd.md#3-requisitos-funcionais), [roteiro do grill](../produto/roteiro-grill.md) |
| 2026-12-04 | Termos das entrevistas confirmados para o repositório público; "falhas depois de atualizações da plataforma" generalizado para "falha da própria plataforma" | [Registros das entrevistas](../produto/discovery/) |
| 2026-12-05 | **IA reposicionada:** de priorizar a carteira para **diagnosticar por que a alocação automática falhou** e recomendar a próxima ação. Seguiu a recomendação do agente | [PRD](../produto/prd.md#1-visão-e-objetivo), [síntese](../produto/discovery/sintese-entrevistas.md) |
| 2026-12-05 | Constitution: cobertura mínima de 85% nos testes Apex; 100% dos casos adversariais do eval bloqueiam o merge, e a taxa dos casos comuns e difíceis fica para o checkpoint 05. Seguiu a recomendação do agente | [Constitution](../../.specify/memory/constitution.md) |
| 2026-12-05 | MoSCoW: simulador determinístico da automação de alocação como Must (RF10) e as 4 ações do RF4 como Must. Seguiu a recomendação do agente | [MoSCoW](../produto/moscow.md) |
| 2026-12-07 | Simulador: a tentativa acontece quando a RR é salva, no horário real, e o POD pode disparar rodadas com horário simulado; fora do horário da automação, a tentativa é gravada como falha. Indicador "começam na semana" = não alocadas dos próximos 7 dias. Seguiu a recomendação do agente | [Spec 001](../specs/001-simulador-alocacao/spec.md#clarifications), [spec 002](../specs/002-visao-unificada/spec.md#clarifications) |
| 2026-12-07 | Mapa de causa para ação do diagnóstico (skills desatualizados: escalar ao RM; pré-requisito ausente: preparar o chamado); RRs bloqueadas por pré-requisito diagnosticadas por regra fixa, sem IA; sem nível de confiança, com as duas causas quando os sinais competem; novo estado "escalada ao RM"; texto do chamado por modelo fixo. Seguiu a recomendação do agente | [Spec 003](../specs/003-diagnostico-ia/spec.md#clarifications), [spec 004](../specs/004-acoes-diretas/spec.md#clarifications) |
| 2026-12-07 | Metas do PRD v1: ação correta no mesmo dia útil da falha em pelo menos 80% das falhas; % de RRs confirmadas até o início sem meta numérica, só com a direção. Seguiu a recomendação do agente | [PRD](../produto/prd.md#6-métricas-de-sucesso) |

## 3. Onde o agente errou

| Erro | Como foi percebido | O que mudou |
|---|---|---|
| O agente tratava a viagem **pendente** como risco nos artefatos e no mock, sem saber da aprovação automática ao fim do prazo. | A Nicoli explicou a regra (2026-11-26), e o entrevistado 01 confirmou depois, no cenário C. | O sinal de viagem passou a indicar risco só na recusa ou com o início antes do fim do prazo. |
| O cenário C1 do roteiro ("pendente; não se sabe quando foi a última tentativa") estava mal definido. | O entrevistado 01 respondeu "pendente de quê?". | Os cenários do eval devem trazer o estado exato da tentativa da automação. |
| As dores do checkpoint 01 foram escritas a partir da visão do POD sobre o processo, e o agente não marcou com força suficiente que eram hipóteses: três delas não se confirmaram nas entrevistas. | Síntese das entrevistas (2026-12-04). | Problema reescrito com base nas entrevistas; as dores antigas ficam como registro histórico no roteiro do grill. |

## 4. Onde o POD interveio

| Intervenção | Motivo | Resultado |
|---|---|---|
| Entrevistas **assíncronas**, com as respostas trazidas em **fotos** | Não transferir dados diretamente de um ativo da empresa | Nenhum texto original entrou no repositório; o agente registrou só a versão anonimizada |
| O POD ajustou o texto de 3 cenários ao enviar (A1, B2 e C3) | Aproximar os cenários da situação real dos PMs | Os registros indicam a versão enviada |
| **Cliques mantidos como métrica principal**; o agente tinha recomendado trocar por "tempo da falha até a ação correta", porque as entrevistas não trouxeram dado de cliques | A ideia central do produto, além da IA, sempre foi otimizar a jornada do PM na interface (PM Journey) | Cliques continuam como principal, com a linha de base a mapear no teste do protótipo (checkpoint 03). O tempo da falha até a ação virou a métrica complementar, no lugar do tempo de reação |
| **RF6 (acompanhamento da viagem) rebaixado para Could**; o agente tinha recomendado Won't no MVP | Tamanho do MVP | RF6 fica como Could no PRD |
| Regra **"declarativo antes de código"** (Flow antes de Apex) **removida** da constitution; o agente tinha recomendado mantê-la como recomendação (SHOULD) | O POD tem mais controle sobre o código Apex do que sobre a automação declarativa | Flow ou Apex é decidido caso a caso no plano de cada feature |
| **RF8 (visão do RM) como Won't no MVP**; o agente tinha recomendado Could | Foge do escopo do MVP | O MVP é só do PM; o RM recebe a RR escalada com o diagnóstico anexado, pelas telas padrão |
| **Indicador separado para "bloqueadas por pré-requisito"** na visão unificada; o agente tinha recomendado somá-las ao indicador "com falha" | A causa de uma falha é mais complexa do que um pré-requisito ausente; misturar as duas no mesmo indicador esconde essa diferença | A visão passa de 4 para 5 indicadores (spec 002 e RF1 do PRD) |
| **Sugestão determinística de datas** na ação "trocar as datas e tentar de novo", mantendo a opção de o PM informar as datas; o agente tinha recomendado só o PM informar, por simplicidade | A sugestão poupa tempo, e a opção de digitar mantém o controle com o PM | A spec 004 ganha a sugestão do próximo período livre com recurso compatível (FR-005) |
| **Sem perguntas de acompanhamento** aos 2 PMs; o agente tinha recomendado fazê-las (confiança no diagnóstico, frequência de cada causa e mapa de causa para ação) | O POD vai inferir a solução com base na própria experiência | A validação do mapa de causa para ação, da frequência das causas e dos casos difíceis do eval passa para o teste do protótipo (checkpoint 03). Até lá, o gabarito do eval reflete a visão do POD, e isso é um risco registrado no AI Canvas |

## 5. Aprendizados que vão para o AGENTS.md

Aceito pelo POD em 2026-12-07 e incluído no [AGENTS.md](../../AGENTS.md#2-papel-do-agente):

- **Toda dor declarada pelo POD é hipótese até ter evidência de usuário.** O agente marca a origem de cada dor (POD ou entrevista) nos artefatos de produto.

## 6. Pendências do checkpoint

- [x] Evidências de discovery: [2 entrevistas](../produto/discovery/) e [síntese](../produto/discovery/sintese-entrevistas.md)
- [x] Reposicionamento da IA decidido e aplicado ao PRD, ao Lean Canvas e à hipótese
- [x] ~~Perguntas de acompanhamento aos 2 PMs~~: não serão feitas (decisão do POD, 2026-12-07); a validação passa para o teste do protótipo (checkpoint 03)
- [x] Constitution do Spec Kit (v1.0.0)
- [x] AI Canvas
- [x] MoSCoW formal
- [x] Histórias com critérios Dado/Quando/Então (Spec Kit): specs 001 a 004, uma por épico Must
- [x] PRD v1
- [ ] Tag `checkpoint-02`
