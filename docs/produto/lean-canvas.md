# Lean Canvas

> **Enquadramento:** intraempreendedorismo (ver [README](../../README.md)). O cliente é interno e "receita" significa valor para o negócio.
> **Origem:** grill do problema do checkpoint 01 (P1 a P11), a partir do [roteiro](roteiro-grill.md). Problema, proposta de valor e solução reescritos em 2026-12-05 com a [síntese das entrevistas](discovery/sintese-entrevistas.md).
> **Confidencialidade:** descrição genérica de mercado (AGENTS.md, seção 1).

Ordem de preenchimento (slide 30 da Aula 01): problema → segmentos → proposta de valor → solução e demais blocos.

## 1. Problema

Em empresas de serviços profissionais de tecnologia, o Gerente de Projetos (PM) abre Requisições de Recurso (RRs) e espera que uma automação aloque o recurso na hora. Quando a alocação automática falha, o PM percebe na hora, mas **não sabe por quê**, e não tem como descobrir sozinho.

1. **Falha opaca:** a automação não retorna candidatos, e a mensagem de erro, quando existe, é genérica ou técnica demais. Causas diferentes (erro na RR, skills desatualizados, falta de agenda, pré-requisito do projeto, horário, falha da plataforma) parecem iguais por fora.
2. **Dependência para diagnosticar:** o PM recorre a um ponto de apoio interno, que clona a RR para testar e, sem achar a causa, abre um chamado para TI. No relato mais recente, resolver levou cerca de 2 dias.
3. **Alocação manual como saída:** com urgência, a RR vai para o RM alocar manualmente, o que a empresa quer evitar.
4. **Falhas em massa investigadas uma a uma:** quando a plataforma falha, várias RRs quebram do mesmo jeito, e cada PM investiga a sua até alguém perceber o padrão.
5. **Visão por projeto, não por PM:** o PM vê as RRs dentro de cada projeto, sem uma visão consolidada da carteira.

**Alternativas atuais:**
- Pedir ajuda ao ponto de apoio e abrir chamado para TI.
- Clonar a RR ou trocar as datas por tentativa e erro.
- Mandar a RR para alocação manual pelo RM.

> As dores do checkpoint 01 sobre "problemas descobertos tarde" e "cobrança do gestor da viagem" não se confirmaram nas entrevistas e saíram do foco. Ver a [síntese](discovery/sintese-entrevistas.md#situação-das-hipóteses).

## 2. Segmentos de clientes

- **Usuário principal:** Gerente de Projetos (PM) que depende de RRs internas. As RRs de parceiro ficam para uma evolução futura, porque o processo ainda não está totalmente implementado na operação.
- **Usuário secundário:** Gerente de Recursos (RM), que recebe as RRs escaladas para alocação manual.
- **Early adopters:** os 2 PMs entrevistados no checkpoint 02, que também testam o protótipo no checkpoint 03. Um deles é o ponto de apoio dos outros PMs para falhas de alocação.

## 3. Proposta de valor única

**PM Journey: a causa provável e a próxima ação certa para cada RR que a alocação automática não conseguiu alocar, explicadas pela IA e a até 3 cliques.**

O diferencial da IA (P1, reposicionado pelo POD em 2026-12-05):
- **Diagnostica a causa** cruzando sinais heterogêneos: a mensagem de erro, os campos da RR, os pré-requisitos do projeto, os skills e a agenda dos recursos compatíveis, o horário da tentativa e outras falhas no mesmo período. Uma regra fixa não distingue bem causas que parecem iguais por fora.
- **Explica em linguagem natural** a causa e a evidência, para o PM agir sem precisar de outra pessoa.
- **Reconhece a falha geral** quando várias RRs falham com o mesmo padrão, e recomenda um chamado único.
- **Antecipar** a falha antes da tentativa fica como evolução, porque depende de padrões de histórico difíceis de provar com dados sintéticos.

## 4. Solução

- Uma tela única com todas as RRs da carteira do PM, consolidada por PM e não por projeto.
- Para cada RR com falha, o diagnóstico da IA: causa provável, evidência e ação recomendada.
- A ação executada a partir da própria tela, em até 3 cliques: corrigir a RR, trocar as datas, escalar ao RM ou preparar o chamado com a evidência. A IA recomenda; o PM executa.

## 5. Canais

- App Lightning dentro da plataforma que o PM já usa, liberado por permission set ([ADR-0003](../adr/0003-app-lightning-interno.md)).
- Adoção começa pelos early adopters e se espalha por indicação entre PMs.

## 6. Valor para o negócio (no lugar de receitas)

- Horas de PM e do ponto de apoio economizadas em investigar falhas de alocação.
- Menos chamados para TI sem causa identificada, e um chamado único quando a falha é geral.
- Menos RRs enviadas para alocação manual pelo RM.

## 7. Custos

- Horas do POD para construir e manter.
- Custo de cada chamada à IA por diagnóstico.
- Licenças da plataforma que já existem, sem custo novo de ferramenta.

## 8. Métricas-chave

| Nível | Métrica | Hoje | Meta |
|---|---|---|---|
| **Principal** | Cliques para o PM identificar a causa e executar a ação necessária sobre uma RR com falha | 10 a 12 (estimativa do POD) | 2 a 3 |
| Complementar | Tempo da falha da alocação até a ação correta | Cerca de 2 dias quando depende de chamado (entrevista 02) | _(definir no CP02)_ |
| Resultado | % de RRs confirmadas até a data de início | _(sem dado nas entrevistas)_ | _(definir no CP02)_ |

A métrica principal foi mantida pelo POD em 2026-12-05. As entrevistas não trouxeram dado de cliques; a linha de base será mapeada no teste do protótipo (checkpoint 03).

## 9. Vantagem injusta

- **Lacuna real:** nem a solução de PSA nem o que já existe implementado oferecem uma tela unificada nativa com essas funcionalidades.
- **Conhecimento de domínio:** o POD vive o processo no dia a dia e conhece as dores reais.
- **Roda onde os dados já estão:** sem integração nem ferramenta nova para o PM aprender.
