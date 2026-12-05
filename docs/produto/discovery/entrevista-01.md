# Entrevista 01

- **Data:** 2026-12-02 (assíncrona, por chat)
- **Perfil:** PM experiente que hoje atua menos com carteira própria e mais como **ponto de apoio dos outros PMs** para falhas de alocação. Respondeu pela média dos PMs e pela própria experiência passada.
- **Volume declarado:** dezenas de projetos por PM; ao menos 2 RRs internas por projeto (uma de arquiteto, no início, e uma de implantação, na execução); algumas alocações de implantação por semana por PM. A maior parte das alocações é remota; uma parte dos projetos tem execução presencial, mas sem viagem (só deslocamento local).

> **Viés a considerar:** como ponto de apoio, este entrevistado vê as falhas de muitos PMs, mas não é o PM típico. As respostas descrevem o processo de investigação mais do que a rotina de acompanhar uma carteira.

## Dores (O1)

| Dor | Apareceu? | Espontânea ou induzida? | Evidência (fato contado, anonimizado) |
|---|---|---|---|
| Visibilidade fragmentada | Parcial | Espontânea (na mensagem 2) | Hoje há um painel na página inicial do PM e um relatório de alocações que começam ou terminam, organizado **por projeto**. Destacou como vantagem da ideia ser "consolidado por PM, e não por projeto" |
| Problemas descobertos tarde | **Não** | — | Quando a alocação automática funciona, o PM sabe na hora quem foi alocado. Quando falha, também sabe na hora |
| Automação falha em silêncio | **Reformulada** | Espontânea | A falha **não é silenciosa**, é **opaca**: a automação não retorna candidatos "mesmo estando tudo aparentemente certo", e a mensagem de erro, quando existe, é genérica ou técnica demais. Não reconheceu o termo "RR travada" |
| Cobrança manual | Não | Induzida | Nunca viu uma viagem recusada. Lembrou que a aprovação é automática ao fim do prazo do gestor, por isso não vê risco numa viagem pendente |
| Começar sem recurso | Não citada | — | Não relatou projeto começando sem recurso; relatou risco de **reagendar com o cliente** se não houver alternativa |

**A dor que mais pesa:** descobrir **por que** a alocação automática falhou. As causas possíveis são várias (erro do PM ao criar a RR, skills desatualizados dos recursos, falta de agenda nas datas, pré-requisito do projeto como o tier, falha da própria plataforma), e o PM não tem como distinguir uma da outra.

## Linhas de base (O2 a O4), estimativas declaradas

- **Cliques e telas para identificar e executar uma ação:** não informado. Não existe relatório para falhas; o PM vê o estado das RRs dentro de cada projeto.
- **Tempo de reação (do risco à ação):** imediato para perceber a falha. O tempo longo está em **resolver**: investigação pelo ponto de apoio e, quando não acha a causa, um chamado para TI, cujo primeiro atendimento "costuma demorar".
- **RRs que chegam ao início sem confirmação:** não informado.

## Como a falha é tratada hoje (passo a passo declarado)

1. A alocação automática não retorna candidatos.
2. Sem pressa, o PM aciona o ponto de apoio para investigar. Com urgência, envia a RR ao RM para alocação manual, com autorização do seu gestor. Há pressão para **evitar** a alocação manual.
3. O ponto de apoio procura erro na RR, problema de skills ou de agenda dos recursos e orienta o PM a corrigir ou trocar as datas.
4. Se não acha nada, **clona a RR** (para descartar um erro de criação difícil de ver) e abre um chamado para TI com o clone, enquanto a original segue para alocação manual.
5. Às vezes, pede ajuda a outras equipes que têm ferramentas de diagnóstico. O acesso a essas ferramentas foi **negado** ao ponto de apoio.
6. TI às vezes encontra e corrige a causa, mas muitas vezes responde que não identificou problema.

## Sinais usados para priorizar (O5)

- Dias até o início da atividade.
- Se a automação já foi tentada e falhou, ou se nem foi tentada.
- Se o pré-requisito pode ser corrigido pelo próprio PM ou depende de um chamado (o tier do projeto, por exemplo, o PM não consegue alterar).
- **Várias RRs falhando ao mesmo tempo indicam problema da plataforma**, não do PM: investiga as 2 ou 3 primeiras e, se o erro é o mesmo, abre um chamado único.
- A automação só roda em horário comercial (à noite, nos fins de semana e nos feriados, não).

## Cenários (O6)

O POD ajustou o texto de alguns cenários ao enviar (A1 com "falta de pré-configuração na região"; B2 com "informação faltando para rodar a automação"; C3 com "não está claro se a viagem será aprovada").

| Cenário | Ordem escolhida | Ação | Justificativa (palavras do PM, resumidas) |
|---|---|---|---|
| A | **A2** primeiro (A1 e A3 não comentadas) | Procurar um recurso local na mesma data ou propor execução remota ao cliente; sem alternativa, reagendar | "Está previsto para daqui 3 dias e o gestor não autorizou a viagem" |
| B | **B1**, depois **B3** (B2 não comentada) | B1: tentar a alocação. B3: investigar se é erro na RR ou falta de recurso; trocar datas ou mandar ao RM, e envolver o ponto de apoio | B1 "devido à data"; B3 "se já tentou e não conseguiu, precisa investigar o motivo" |
| C | **C2** primeiro; C1 ambígua; C3 sem problema | C2: abrir chamado para definir o tier | C2: "sem tier a RR não vai funcionar, e o PM não consegue alterar". C1: "pendente de quê?". C3: "a viagem é aprovada automaticamente ao fim do prazo, então não temos um problema" |

## Confiança na IA (O7)

- **Reação:** "Parece bem legal mesmo".
- **Valor percebido:** a consolidação **por PM**, e não por projeto.
- **Seguiria quando / não seguiria quando / precisa mostrar:** não respondido. Ficou para o acompanhamento.

## Surpresas e hipóteses novas

- **"RR travada" não é um conceito do PM.** O conceito é "a alocação automática falhou".
- **O problema central é diagnóstico, não priorização.** O PM descobre a falha na hora, mas não sabe a causa, depende de uma pessoa de apoio e de chamados para TI.
- **Falhas em massa** costumam ser falhas da própria plataforma. Detectar que várias RRs falharam do mesmo jeito evita investigar uma por uma.
- **Viagem recusada é rara ou inexistente** na experiência do entrevistado. Pendente perto do início não é visto como risco.
- A recusa de viagem, se ocorrer, leva a: procurar recurso local, propor execução remota, criar nova RR em outra data ou recorrer a parceiro (fora do MVP).
