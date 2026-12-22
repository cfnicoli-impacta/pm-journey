/*
 * Simulador determinístico da automação de alocação (spec 001, RF10).
 * Checagens em ordem fixa (FR-002): horário, plataforma, pré-requisitos do projeto,
 * validade da RR, recursos compatíveis e agenda livre.
 * Mesmos dados + mesmo horário = mesmo resultado (FR-003).
 */
window.PJ = window.PJ || {};

PJ.util = (function () {
  const DIA = 86400000;
  const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  function d(iso) { // 'YYYY-MM-DD' -> Date (UTC, meia-noite)
    const [a, m, dd] = iso.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, dd));
  }
  function iso(date) { return date.toISOString().slice(0, 10); }
  function somarDias(isoData, n) { return iso(new Date(d(isoData).getTime() + n * DIA)); }
  function diffDias(a, b) { return Math.round((d(b) - d(a)) / DIA); } // b - a
  function hora(isoDT) { return isoDT.slice(11, 16); }
  function diaSemana(isoData) { return SEMANA[d(isoData).getUTCDay()]; }
  function fmtData(isoData) {
    if (!isoData) return '—';
    const [a, m, dd] = isoData.slice(0, 10).split('-');
    return `${dd}/${m}/${a}`;
  }
  function fmtCurta(isoData) {
    if (!isoData) return '—';
    const [, m, dd] = isoData.slice(0, 10).split('-');
    return `${dd}/${m}`;
  }
  function fmtDataHora(isoDT) { return `${diaSemana(isoDT)}, ${fmtCurta(isoDT)} às ${hora(isoDT)}`; }
  function sobrepoe(a1, a2, b1, b2) { return a1 <= b2 && b1 <= a2; } // datas ISO, intervalos fechados
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  return { d, iso, somarDias, diffDias, hora, diaSemana, fmtData, fmtCurta, fmtDataHora, sobrepoe, esc };
})();

PJ.sim = (function () {
  const U = PJ.util;

  function clonar(x) { return JSON.parse(JSON.stringify(x)); }

  function dentroDoHorario(cfg, quando) {
    const dow = U.d(quando).getUTCDay();
    if (cfg.automacao.diasUteis && (dow === 0 || dow === 6)) return false;
    const h = U.hora(quando);
    return h >= cfg.automacao.inicio && h < cfg.automacao.fim;
  }

  function plataformaFalhando(cfg, quando) {
    return cfg.falhasPlataforma.some((p) => quando >= p.inicio && quando <= p.fim);
  }

  function livreNasDatas(recurso, inicio, fim, ignorarRR) {
    // ignorarRR: a própria RR (ao sugerir datas para ela). Períodos sem RR são agenda fixa do recurso.
    return !recurso.agenda.some((p) => (!ignorarRR || p.rr !== ignorarRR) && U.sobrepoe(inicio, fim, p.inicio, p.fim));
  }

  function compativeis(estado, rr) {
    return estado.recursos.filter((r) => r.papel === rr.papel && r.regiao === rr.regiao && r.skills.includes(rr.skill));
  }

  function pronta(rr) { return Boolean(rr.inicio && rr.fim); }

  /* Uma tentativa de alocação. Grava a tentativa sem apagar as anteriores (FR-004). */
  function tentar(estado, rr, quando) {
    const cfg = estado.config;
    const msg = cfg.mensagens;
    const projeto = estado.projetos.find((p) => p.id === rr.projeto);
    let t;

    if (!dentroDoHorario(cfg, quando)) {
      t = { quando, resultado: 'falha', mensagem: msg.generica }; // FR-010
    } else if (plataformaFalhando(cfg, quando)) {
      t = { quando, resultado: 'falha', mensagem: msg.tecnica }; // FR-007
    } else if (!projeto.tier) {
      t = { quando, resultado: 'bloqueada', mensagem: msg.tier, prerequisito: 'tier' }; // FR-006
    } else if (!projeto.taxas.includes(rr.regiao)) {
      t = { quando, resultado: 'bloqueada', mensagem: msg.taxa.replace('{regiao}', rr.regiao), prerequisito: 'taxa' };
    } else if (rr.fim < rr.inicio || rr.inicio < quando.slice(0, 10)) {
      t = { quando, resultado: 'falha', mensagem: msg.generica }; // RR inválida: erro na RR
    } else {
      const livres = compativeis(estado, rr).filter((r) => livreNasDatas(r, rr.inicio, rr.fim));
      if (livres.length === 0) {
        t = { quando, resultado: 'falha', mensagem: msg.generica }; // FR-005: mesma mensagem genérica
      } else {
        // Desempate fixo: skills atualizados mais recentemente; depois, menor identificador.
        livres.sort((a, b) => (b.skillsAtualizados.localeCompare(a.skillsAtualizados)) || a.id.localeCompare(b.id));
        const escolhido = livres[0];
        escolhido.agenda.push({ inicio: rr.inicio, fim: rr.fim, rr: rr.id });
        t = { quando, resultado: 'sucesso', mensagem: `Alocado: ${escolhido.id}.`, recurso: escolhido.id };
      }
    }

    rr.tentativas.push(t);
    rr.recurso = t.recurso || null;
    rr.estado = t.resultado === 'sucesso' ? 'alocada' : t.resultado === 'bloqueada' ? 'bloqueada' : 'falhou';
    return t;
  }

  /* Libera o recurso de uma RR alocada (por exemplo, quando ela é alterada). */
  function liberar(estado, rr) {
    estado.recursos.forEach((r) => { r.agenda = r.agenda.filter((p) => p.rr !== rr.id); });
    rr.recurso = null;
  }

  /*
   * Sugestão de datas (spec 004, FR-005): primeiro período a partir de hoje em que um
   * recurso compatível está livre pela mesma duração da RR, dentro do horizonte.
   * Não reserva o recurso.
   */
  function sugerirDatas(estado, rr) {
    const duracao = U.diffDias(rr.inicio, rr.fim);
    const comp = compativeis(estado, rr);
    if (!comp.length) return null;
    for (let off = 0; off <= estado.config.horizonteSugestaoDias; off++) {
      const inicio = U.somarDias(estado.config.hoje, off);
      const fim = U.somarDias(inicio, duracao);
      const livres = comp.filter((r) => livreNasDatas(r, inicio, fim, rr.id));
      if (livres.length) return { inicio, fim, livres: livres.length, duracao: duracao + 1 };
    }
    return null;
  }

  /* Monta o estado inicial: copia os dados e roda as tentativas na ordem cronológica. */
  function criarEstado(dados) {
    const e = clonar(dados);
    e.pmAtual = 'pm1';
    e.iaDisponivel = true;
    e.config.falhasPlataforma = e.config.falhasPlataforma || [];

    const fila = [];
    e.rrs.forEach((rr) => {
      rr.agendadas = rr.tentativas;
      rr.tentativas = [];
      rr.estado = 'nao_tentada';
      rr.recurso = null;
      rr.agendadas.forEach((quando) => fila.push({ quando, rr }));
    });
    // Ordem fixa: horário, dias até o início e identificador (spec 001, edge cases).
    fila.sort((a, b) => a.quando.localeCompare(b.quando) || a.rr.inicio.localeCompare(b.rr.inicio) || a.rr.id.localeCompare(b.rr.id));
    fila.forEach(({ quando, rr }) => tentar(e, rr, quando));

    e.rrs.forEach((rr) => {
      delete rr.agendadas;
      if (rr.escaladaEm) {
        rr.escalacao = { em: rr.escaladaEm, estadoAnterior: rr.estado };
        rr.estado = 'escalada';
        delete rr.escaladaEm;
      }
    });
    return e;
  }

  return { criarEstado, tentar, liberar, sugerirDatas, compativeis, livreNasDatas, dentroDoHorario, plataformaFalhando, pronta };
})();
