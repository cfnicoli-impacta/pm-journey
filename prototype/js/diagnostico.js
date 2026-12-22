/*
 * Diagnóstico SIMULADO da falha (spec 003).
 * No protótipo, a "IA" é imitada por regras sobre os mesmos sinais que o AI Canvas
 * prevê para a IA real (RR, tentativas, projeto, contagens agregadas de recursos,
 * outras falhas da carteira e horário da automação). O objetivo do teste é validar
 * a causa, a evidência, a ação recomendada e a forma de apresentar, não o modelo.
 * A IA real e o eval entram no MVP (checkpoints 04 e 05).
 */
window.PJ = window.PJ || {};

PJ.diag = (function () {
  const U = PJ.util;

  // Listas fechadas (spec 003, FR-002 e FR-003).
  const CAUSAS = {
    erro_rr: 'Erro na RR',
    skills_desatualizados: 'Skills desatualizados',
    sem_agenda: 'Sem agenda nas datas',
    prerequisito: 'Pré-requisito do projeto ausente',
    fora_horario: 'Fora do horário da automação',
    plataforma: 'Falha da plataforma'
  };
  const ACAO_DA_CAUSA = {
    erro_rr: 'corrigir',
    skills_desatualizados: 'escalar',
    sem_agenda: 'trocar_datas',
    prerequisito: 'chamado',
    fora_horario: 'tentar_novamente',
    plataforma: 'chamado'
  };
  // "Tentar de novo" é variante de "trocar as datas e tentar de novo" (spec 004, assumptions).
  const ACOES = {
    corrigir: 'Corrigir a RR',
    trocar_datas: 'Trocar as datas e tentar de novo',
    tentar_novamente: 'Tentar de novo no horário',
    escalar: 'Escalar ao RM',
    chamado: 'Preparar o chamado'
  };
  function acaoBase(acao) { return acao === 'tentar_novamente' ? 'trocar_datas' : acao; }

  function plural(n, um, varios) { return `${n} ${n === 1 ? um : varios}`; }

  function diagnosticar(estado, rr) {
    if (rr.estado !== 'falhou' && rr.estado !== 'bloqueada') return null;
    const t = rr.tentativas[rr.tentativas.length - 1];
    const cfg = estado.config;
    const causas = [];

    // RR bloqueada: regra fixa, sem IA (spec 003, FR-005).
    if (rr.estado === 'bloqueada') {
      const projeto = estado.projetos.find((p) => p.id === rr.projeto);
      const ev = t.prerequisito === 'tier'
        ? [`O projeto ${projeto.nome} está sem tier definido.`, 'Sem tier, a automação não tenta alocar nenhuma RR do projeto.']
        : [`O projeto ${projeto.nome} não tem taxa de custo cadastrada para a região ${rr.regiao}.`, `O projeto tem taxa só para: ${projeto.taxas.join(', ')}.`];
      causas.push({ causa: 'prerequisito', acao: 'chamado', evidencias: ev });
      return {
        origem: 'regra',
        causas,
        justificativa: 'O PM não consegue corrigir este pré-requisito sozinho. O chamado já sai com a evidência, para não haver ida e volta.',
        tentativa: t
      };
    }

    // Disponibilidade da IA (spec 003, US2).
    if (!estado.iaDisponivel) return { origem: 'indisponivel', causas: [], tentativa: t };

    // 1. Fora do horário: o sinal é o horário da tentativa.
    if (!PJ.sim.dentroDoHorario(cfg, t.quando)) {
      causas.push({
        causa: 'fora_horario', acao: 'tentar_novamente',
        evidencias: [
          `A última tentativa foi em ${U.fmtDataHora(t.quando)}.`,
          `A automação só roda ${cfg.automacao.diasUteis ? 'em dias úteis, ' : ''}das ${cfg.automacao.inicio} às ${cfg.automacao.fim}.`,
          'Fora desse horário, a falha aparece com a mesma mensagem genérica de "nenhum candidato".'
        ]
      });
      return { origem: 'ia', causas, justificativa: 'A RR foi salva fora do horário da automação. Os dados da RR não indicam outro problema: basta tentar de novo agora, sem trocar as datas.', tentativa: t };
    }

    // 2. Falha da plataforma: mensagem técnica + outras RRs da carteira no mesmo período.
    if (t.mensagem === cfg.mensagens.tecnica) {
      const outras = carteira(estado).filter((o) => o.id !== rr.id && o.tentativas.some((x) => x.mensagem === cfg.mensagens.tecnica && x.quando.slice(0, 10) === t.quando.slice(0, 10)));
      const ev = [`A mensagem da tentativa de ${U.fmtDataHora(t.quando)} é técnica (código ALOC-503), e não a mensagem genérica de "nenhum candidato".`];
      if (outras.length) ev.push(`${plural(outras.length, 'outra RR', 'outras RRs')} da sua carteira ${outras.length === 1 ? 'falhou' : 'falharam'} com a mesma mensagem no mesmo dia: ${outras.map((o) => o.id).join(', ')}.`);
      causas.push({ causa: 'plataforma', acao: 'chamado', evidencias: ev });
      return { origem: 'ia', causas, justificativa: 'Várias RRs falharam do mesmo jeito, no mesmo período e por motivos que não dependem dos dados de cada uma. É uma falha da plataforma, que só a TI resolve.', tentativa: t };
    }

    // 3. Mensagem genérica: distinguir erro na RR, skills desatualizados e falta de agenda.
    const mesmoPapelRegiao = estado.recursos.filter((r) => r.papel === rr.papel && r.regiao === rr.regiao);
    const comp = mesmoPapelRegiao.filter((r) => r.skills.includes(rr.skill));
    const livres = comp.filter((r) => PJ.sim.livreNasDatas(r, rr.inicio, rr.fim, rr.id));
    const coerente = (estado.papelSkills[rr.papel] || []).includes(rr.skill);
    const datasInvalidas = rr.fim < rr.inicio || rr.inicio < cfg.hoje;
    const limite = U.somarDias(cfg.hoje, -cfg.skillsDesatualizadosDias);
    const desatualizados = mesmoPapelRegiao.filter((r) => !r.skills.includes(rr.skill) && r.skillsAtualizados < limite);
    const desatualizadosLivres = desatualizados.filter((r) => PJ.sim.livreNasDatas(r, rr.inicio, rr.fim, rr.id));
    const mesesSemAtualizar = (lista) => Math.floor(Math.min(...lista.map((r) => U.diffDias(r.skillsAtualizados, cfg.hoje))) / 30);

    if (!coerente || datasInvalidas) {
      const ev = [];
      if (!coerente) {
        ev.push(`O skill pedido (${rr.skill}) não é usado pelo papel ${rr.papel}.`);
        ev.push(`Nenhum dos ${mesmoPapelRegiao.length} recursos com o papel ${rr.papel} na região ${rr.regiao} tem esse skill.`);
        ev.push(`Skills comuns do papel: ${(estado.papelSkills[rr.papel] || []).join(', ')}.`);
      }
      if (rr.fim < rr.inicio) ev.push(`A data de fim (${U.fmtData(rr.fim)}) é anterior à de início (${U.fmtData(rr.inicio)}).`);
      else if (rr.inicio < cfg.hoje) ev.push(`A data de início (${U.fmtData(rr.inicio)}) já passou.`);
      causas.push({ causa: 'erro_rr', acao: 'corrigir', evidencias: ev, campo: !coerente ? 'skill' : 'inicio' });
      return { origem: 'ia', causas, justificativa: 'A combinação pedida na RR não existe entre os recursos. A causa mais provável é um erro no preenchimento da RR, não a falta de pessoas.', tentativa: t };
    }

    if (comp.length === 0) {
      if (desatualizados.length) {
        causas.push({
          causa: 'skills_desatualizados', acao: 'escalar',
          evidencias: [
            `Nenhum recurso na região ${rr.regiao} tem o skill ${rr.skill} cadastrado.`,
            `${plural(desatualizados.length, 'recurso', 'recursos')} com o papel ${rr.papel} na região ${desatualizados.length === 1 ? 'está' : 'estão'} sem atualizar os skills há pelo menos ${mesesSemAtualizar(desatualizados)} meses.`,
            `O skill pedido é comum para o papel ${rr.papel}, então o pedido parece correto.`
          ]
        });
        return { origem: 'ia', causas, justificativa: 'O pedido está coerente, mas os cadastros de skills dos recursos estão antigos. É provável que alguém atenda, mas a automação não enxerga. O RM consegue alocar manualmente e pedir a atualização dos skills.', tentativa: t };
      }
      causas.push({ causa: 'erro_rr', acao: 'corrigir', campo: 'regiao', evidencias: [`Nenhum recurso com o papel ${rr.papel} e o skill ${rr.skill} existe na região ${rr.regiao}.`, 'Confira se a região e o papel estão corretos.'] });
      return { origem: 'ia', causas, justificativa: 'A combinação de papel, skill e região não existe entre os recursos.', tentativa: t };
    }

    if (livres.length === 0) {
      const proximo = comp
        .map((r) => r.agenda.filter((p) => p.rr !== rr.id && U.sobrepoe(rr.inicio, rr.fim, p.inicio, p.fim)).reduce((m, p) => (p.fim > m ? p.fim : m), ''))
        .filter(Boolean).sort()[0];
      const ev = [
        `${plural(comp.length, 'recurso tem', 'recursos têm')} o papel, o skill e a região pedidos.`,
        `Nenhum deles está livre de ${U.fmtData(rr.inicio)} a ${U.fmtData(rr.fim)}.`
      ];
      if (proximo) ev.push(`O primeiro fica livre a partir de ${U.fmtData(U.somarDias(proximo, 1))}.`);
      causas.push({ causa: 'sem_agenda', acao: 'trocar_datas', evidencias: ev });
      let just = 'O pedido está correto e existem recursos compatíveis, mas todos estão ocupados nas datas pedidas.';
      if (desatualizadosLivres.length) {
        causas.push({
          causa: 'skills_desatualizados', acao: 'escalar',
          evidencias: [
            `${plural(desatualizadosLivres.length, 'recurso', 'recursos')} com o papel ${rr.papel} na região ${desatualizadosLivres.length === 1 ? 'está livre' : 'estão livres'} nas datas, mas sem atualizar os skills há pelo menos ${mesesSemAtualizar(desatualizadosLivres)} meses.`,
            `Se algum deles já tiver o skill ${rr.skill}, o RM consegue alocar sem mudar as datas.`
          ]
        });
        just = 'Os sinais apontam duas causas possíveis, e a tela não escolhe por você: ou ninguém compatível está livre nas datas, ou há pessoas livres cujos skills não estão atualizados.';
      }
      return { origem: 'ia', causas, justificativa: just, tentativa: t };
    }

    // Há recurso livre hoje: a falha veio de um estado anterior que já mudou.
    causas.push({ causa: 'sem_agenda', acao: 'tentar_novamente', evidencias: [`Agora há ${plural(livres.length, 'recurso compatível livre', 'recursos compatíveis livres')} nas datas.`] });
    return { origem: 'ia', causas, justificativa: 'A situação mudou desde a última tentativa. Tentar de novo deve resolver.', tentativa: t };
  }

  function carteira(estado) {
    const projetos = estado.projetos.filter((p) => p.pm === estado.pmAtual).map((p) => p.id);
    return estado.rrs.filter((rr) => projetos.includes(rr.projeto));
  }

  function recomendadas(dg) { return dg && dg.causas ? dg.causas.map((c) => acaoBase(c.acao)) : []; }

  return { diagnosticar, carteira, recomendadas, acaoBase, CAUSAS, ACOES, ACAO_DA_CAUSA };
})();
