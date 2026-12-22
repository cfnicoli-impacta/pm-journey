/*
 * Aplicação do protótipo: visão unificada (spec 002), lista por estado (spec 001),
 * diagnóstico (spec 003) e ações diretas (spec 004).
 * Toda ação é executada pelo PM, com confirmação, por um caminho que não passa
 * pelo diagnóstico (spec 004, FR-010).
 */
(function () {
  const U = PJ.util;
  const D = PJ.diag;
  const esc = U.esc;
  const $ = (sel) => document.querySelector(sel);

  const ESTADOS = {
    alocada: 'Alocada',
    falhou: 'Falhou',
    bloqueada: 'Bloqueada por pré-requisito',
    nao_tentada: 'Não tentada',
    escalada: 'Escalada ao RM'
  };

  let E; // estado da simulação
  const ui = { filtro: 'todos', projeto: 'todos', detalhe: null, gabarito: false, podAberto: false };

  /* ---------- dados derivados ---------- */

  function projeto(id) { return E.projetos.find((p) => p.id === id); }
  function recurso(id) { return E.recursos.find((r) => r.id === id); }
  function rrPorId(id) { return E.rrs.find((r) => r.id === id); }
  function pmAtual() { return E.pms.find((p) => p.id === E.pmAtual); }
  function nomeCurto(p) { return p.nome.split(' · ')[0]; }

  function diasAteInicio(rr) { return rr.inicio ? U.diffDias(E.config.hoje, rr.inicio) : null; }
  function textoDias(n) {
    if (n === null) return 'datas incompletas';
    if (n < 0) return `começou há ${-n} ${-n === 1 ? 'dia' : 'dias'}`;
    if (n === 0) return 'começa hoje';
    if (n === 1) return 'começa amanhã';
    return `em ${n} dias`;
  }
  function naSemana(rr) {
    const n = diasAteInicio(rr);
    return rr.estado !== 'alocada' && n !== null && n <= 7; // inclui hoje e início já passado
  }
  function ordenar(lista) {
    return lista.slice().sort((a, b) => {
      const da = diasAteInicio(a); const db = diasAteInicio(b);
      if (da === null && db !== null) return 1;
      if (db === null && da !== null) return -1;
      return (da - db) || a.id.localeCompare(b.id);
    });
  }
  function carteira() { return D.carteira(E); }

  const INDICADORES = [
    { id: 'falhou', rotulo: 'Com falha', dica: 'A última tentativa falhou', conta: (r) => r.estado === 'falhou', tom: 'erro' },
    { id: 'bloqueada', rotulo: 'Bloqueadas por pré-requisito', dica: 'Dependem de um ajuste no projeto', conta: (r) => r.estado === 'bloqueada', tom: 'alerta' },
    { id: 'semana', rotulo: 'Começam em até 7 dias', dica: 'Ainda não alocadas', conta: naSemana, tom: 'alerta' },
    { id: 'nao_tentada', rotulo: 'Não tentadas', dica: 'Ainda não passaram pela automação', conta: (r) => r.estado === 'nao_tentada', tom: 'neutro' },
    { id: 'alocada', rotulo: 'Alocadas', dica: 'Com recurso definido', conta: (r) => r.estado === 'alocada', tom: 'ok' }
  ];
  const FILTROS = {
    todos: { rotulo: 'Todos os estados', f: () => true },
    falhou: { rotulo: 'Falhou', f: (r) => r.estado === 'falhou' },
    bloqueada: { rotulo: 'Bloqueada por pré-requisito', f: (r) => r.estado === 'bloqueada' },
    escalada: { rotulo: 'Escalada ao RM', f: (r) => r.estado === 'escalada' },
    nao_tentada: { rotulo: 'Não tentada', f: (r) => r.estado === 'nao_tentada' },
    alocada: { rotulo: 'Alocada', f: (r) => r.estado === 'alocada' },
    semana: { rotulo: 'Começam em até 7 dias (não alocadas)', f: naSemana }
  };

  function filtradas() {
    return ordenar(carteira().filter((r) => FILTROS[ui.filtro].f(r) && (ui.projeto === 'todos' || r.projeto === ui.projeto)));
  }

  /* ---------- renderização ---------- */

  function render() {
    const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    const pm = pmAtual();
    const cart = carteira();

    $('#usuario-nome').textContent = `${pm.nome} · PM`;
    $('#data-simulada').textContent = `Hoje: ${U.diaSemana(E.config.hoje)}, ${U.fmtData(E.config.hoje)} · ${U.hora(E.config.agora)} (data simulada)`;

    renderFaixa(pm, cart);
    renderIndicadores(cart);
    renderFiltros(cart);
    renderTabela();
    renderFila(cart);
    if (ui.detalhe) renderDetalhe(ui.detalhe);
    if (ui.podAberto) renderPod();

    const aviso = $('#aviso-ia');
    aviso.hidden = E.iaDisponivel;
    aviso.textContent = 'O diagnóstico está indisponível no momento. As RRs com falha continuam listadas com a mensagem original da automação.';

    if (foco) {
      const el = document.querySelector(`[data-key="${CSS.escape(foco)}"]`);
      if (el) el.focus();
    }
  }

  function renderFaixa(pm, cart) {
    const h = Number(U.hora(E.config.agora).slice(0, 2));
    const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const n = (f) => cart.filter(f).length;
    const itens = [
      { f: 'falhou', n: n(FILTROS.falhou.f), t: ['RR com falha', 'RRs com falha'] },
      { f: 'bloqueada', n: n(FILTROS.bloqueada.f), t: ['bloqueada por pré-requisito', 'bloqueadas por pré-requisito'] },
      { f: 'semana', n: n(naSemana), t: ['não alocada começa em até 7 dias', 'não alocadas começam em até 7 dias'] }
    ].filter((i) => i.n > 0);
    $('#faixa').innerHTML = `
      <p class="saudacao"><strong>${saud}, ${esc(pm.nome.split(' ')[0])}.</strong>
      ${itens.length ? itens.map((i) => `<button type="button" class="faixa-item" data-filtro="${i.f}" data-key="faixa-${i.f}"><span class="ponto" aria-hidden="true"></span>${i.n} ${i.n === 1 ? i.t[0] : i.t[1]}</button>`).join('') : '<span>Nenhuma RR precisa de ação hoje.</span>'}
      </p>`;
  }

  function renderIndicadores(cart) {
    $('#indicadores').innerHTML = INDICADORES.map((ind) => {
      const n = cart.filter(ind.conta).length;
      const ativo = ui.filtro === ind.id;
      return `<button type="button" class="indicador tom-${ind.tom}${ativo ? ' ativo' : ''}" data-filtro="${ind.id}" data-key="ind-${ind.id}" aria-pressed="${ativo}">
        <span class="numero">${n}</span>
        <span class="rotulo">${ind.rotulo}</span>
        <span class="dica">${ind.dica}</span>
      </button>`;
    }).join('');
  }

  function renderFiltros(cart) {
    const projs = E.projetos.filter((p) => p.pm === E.pmAtual);
    if (ui.projeto !== 'todos' && !projs.some((p) => p.id === ui.projeto)) ui.projeto = 'todos';
    $('#filtro-projeto').innerHTML = `<option value="todos">Todos os projetos</option>` +
      projs.map((p) => `<option value="${p.id}"${ui.projeto === p.id ? ' selected' : ''}>${esc(p.nome)}</option>`).join('');
    $('#filtro-estado').innerHTML = Object.entries(FILTROS).map(([k, v]) => `<option value="${k}"${ui.filtro === k ? ' selected' : ''}>${v.rotulo}</option>`).join('');

    const partes = [];
    if (ui.filtro !== 'todos') partes.push(FILTROS[ui.filtro].rotulo);
    if (ui.projeto !== 'todos') partes.push(nomeCurto(projeto(ui.projeto)));
    $('#filtro-ativo').textContent = partes.length ? `Filtrando por: ${partes.join(' + ')}` : '';
    $('#limpar-filtros').hidden = !partes.length;
    $('#lista-contagem').textContent = `${filtradas().length} de ${cart.length}`;
  }

  function seloEstado(rr) {
    return `<span class="selo selo-${rr.estado}">${ESTADOS[rr.estado]}</span>`;
  }

  function celulaDiagnostico(rr, dg) {
    if (!dg) {
      if (rr.estado === 'escalada') return `<span class="sub">Diagnóstico anexado à RR</span>`;
      return '<span class="sub">—</span>';
    }
    if (dg.origem === 'indisponivel') return '<span class="sub">Diagnóstico indisponível</span>';
    const origem = dg.origem === 'regra' ? 'Regra fixa' : 'IA';
    if (dg.causas.length === 2) {
      return `<span class="origem">${origem} · 2 causas possíveis</span>
        <strong class="causa">${D.CAUSAS[dg.causas[0].causa]}</strong> <span class="ou">ou</span> <strong class="causa">${D.CAUSAS[dg.causas[1].causa]}</strong>
        <button type="button" class="link" data-detalhe="${rr.id}" data-key="ver-${rr.id}">Ver a evidência</button>`;
    }
    const c = dg.causas[0];
    return `<span class="origem">${origem}</span>
      <strong class="causa">${D.CAUSAS[c.causa]}</strong>
      <span class="evidencia-curta">${esc(c.evidencias[0])}</span>
      <button type="button" class="link" data-detalhe="${rr.id}" data-key="ver-${rr.id}">Ver a evidência</button>`;
  }

  function botoesAcao(rr, dg, contexto) {
    if (rr.estado === 'alocada') {
      const r = recurso(rr.recurso);
      return `<span class="sub">Alocada para ${esc(r ? r.nome : rr.recurso)}</span>`;
    }
    if (rr.estado === 'escalada') {
      return `<span class="sub">Escalada em ${U.fmtDataHora(rr.escalacao.em)}</span>
        <button type="button" class="botao discreto pequeno" data-desfazer="${rr.id}" data-key="${contexto}-desf-${rr.id}">Desfazer escalação</button>`;
    }
    if (rr.estado === 'nao_tentada') {
      return `<button type="button" class="botao secundario pequeno" data-acao="corrigir" data-rr="${rr.id}" data-key="${contexto}-completar-${rr.id}">Completar a RR</button>`;
    }
    const recs = dg && dg.causas ? dg.causas.map((c) => c.acao) : [];
    const principais = recs.map((a) => `<button type="button" class="botao primario pequeno" data-acao="${a}" data-rr="${rr.id}" data-key="${contexto}-${a}-${rr.id}">${D.ACOES[a]}</button>`).join('');
    const basesRec = recs.map(D.acaoBase);
    const outras = ['corrigir', 'trocar_datas', 'escalar', 'chamado'].filter((a) => !basesRec.includes(a));
    const chamado = rr.chamadoEm ? `<span class="sub ok">Chamado preparado em ${U.fmtDataHora(rr.chamadoEm)}</span>` : '';
    return `${chamado}<div class="acoes">${principais}
      <details class="menu">
        <summary data-key="${contexto}-mais-${rr.id}">${recs.length ? 'Outras ações' : 'Ações'}</summary>
        <div class="menu-itens">
          ${outras.map((a) => `<button type="button" class="botao discreto pequeno" data-acao="${a}" data-rr="${rr.id}" data-key="${contexto}-o-${a}-${rr.id}">${D.ACOES[a]}</button>`).join('')}
        </div>
      </details></div>`;
  }

  function renderTabela() {
    const lista = filtradas();
    document.querySelectorAll('.col-gabarito').forEach((c) => { c.hidden = !ui.gabarito; });
    if (!lista.length) {
      const vazia = carteira().length === 0 ? 'Não há RRs internas na sua carteira.' : 'Nenhuma RR com esse filtro. Limpe os filtros para ver a carteira inteira.';
      $('#linhas').innerHTML = `<tr><td colspan="7" class="vazio">${vazia}</td></tr>`;
      return;
    }
    $('#linhas').innerHTML = lista.map((rr) => {
      const p = projeto(rr.projeto);
      const dg = D.diagnosticar(E, rr);
      const t = rr.tentativas[rr.tentativas.length - 1];
      const n = diasAteInicio(rr);
      const urgente = rr.estado !== 'alocada' && n !== null && n <= 7;
      return `<tr class="linha-${rr.estado}${ui.detalhe === rr.id ? ' selecionada' : ''}" id="linha-${rr.id}">
        <td><button type="button" class="link forte" data-detalhe="${rr.id}" data-key="id-${rr.id}">${rr.id}</button><span class="sub">${esc(p.nome)}</span></td>
        <td>${esc(rr.papel)}<span class="sub">${esc(rr.skill)} · ${esc(rr.regiao)}</span></td>
        <td><span class="${urgente ? 'urgente' : ''}">${textoDias(n)}</span><span class="sub">${U.fmtCurta(rr.inicio)} a ${U.fmtCurta(rr.fim)}</span></td>
        <td>${seloEstado(rr)}${t ? `<span class="sub">Última tentativa: ${U.fmtDataHora(t.quando)}</span>` : '<span class="sub">Sem tentativas</span>'}
          ${t && t.resultado !== 'sucesso' ? `<span class="mensagem">“${esc(t.mensagem)}”</span>` : ''}</td>
        <td class="diag">${celulaDiagnostico(rr, dg)}</td>
        <td class="col-acao">${botoesAcao(rr, dg, 'tab')}</td>
        <td class="col-gabarito sub"${ui.gabarito ? '' : ' hidden'}>${esc(rr.causaEsperada)}</td>
      </tr>`;
    }).join('');
  }

  function renderFila(cart) {
    const itens = ordenar(cart.filter((r) => r.estado === 'falhou' || r.estado === 'bloqueada'));
    $('#fila-contagem').textContent = itens.length;
    if (!itens.length) { $('#fila').innerHTML = '<li class="vazio">Nada pendente. Todas as RRs com falha foram tratadas.</li>'; return; }
    $('#fila').innerHTML = itens.map((rr) => {
      const dg = D.diagnosticar(E, rr);
      const p = projeto(rr.projeto);
      let causa = '';
      if (dg && dg.causas && dg.causas.length) causa = dg.causas.map((c) => D.CAUSAS[c.causa]).join(' ou ');
      else causa = `“${rr.tentativas[rr.tentativas.length - 1].mensagem}”`;
      return `<li class="fila-item tom-${rr.estado}">
        <div class="fila-cabeca"><button type="button" class="link forte" data-detalhe="${rr.id}" data-key="fila-id-${rr.id}">${rr.id}</button>
          <span class="sub">${esc(nomeCurto(p))} · ${esc(rr.papel)} · ${textoDias(diasAteInicio(rr))}</span></div>
        <p class="fila-causa">${esc(causa)}</p>
        ${botoesAcao(rr, dg, 'fila')}
      </li>`;
    }).join('');
  }

  /* ---------- detalhe (gaveta) ---------- */

  function renderDetalhe(id) {
    const rr = rrPorId(id);
    const g = $('#gaveta');
    if (!rr || !carteira().includes(rr)) { fecharDetalhe(); return; }
    const p = projeto(rr.projeto);
    const dg = D.diagnosticar(E, rr);
    const r = rr.recurso ? recurso(rr.recurso) : null;

    let diag = '';
    if (dg && dg.origem === 'indisponivel') {
      diag = `<div class="caixa alerta">O diagnóstico está indisponível no momento. A mensagem original da automação está na lista de tentativas abaixo.</div>`;
    } else if (dg) {
      const origem = dg.origem === 'regra'
        ? 'Regra fixa: pré-requisito do projeto (sem IA)'
        : `Diagnóstico da IA · gerado após a tentativa de ${U.fmtDataHora(dg.tentativa.quando)}`;
      diag = `<p class="origem">${origem}</p>
        <p class="justificativa">${esc(dg.justificativa)}</p>
        ${dg.causas.map((c, i) => `
          <div class="causa-bloco">
            <h4>${dg.causas.length > 1 ? `Causa possível ${i + 1}: ` : 'Causa provável: '}${D.CAUSAS[c.causa]}</h4>
            <p class="sub">Evidência nos dados:</p>
            <ul>${c.evidencias.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
            <p class="recomendacao">Ação recomendada:
              <button type="button" class="botao primario pequeno" data-acao="${c.acao}" data-rr="${rr.id}" data-key="det-rec-${i}">${D.ACOES[c.acao]}</button></p>
          </div>`).join('')}
        <p class="nota">A IA só recomenda. Nenhuma ação é executada sem a sua confirmação.</p>`;
    } else if (rr.estado === 'escalada') {
      diag = `<div class="caixa">Escalada ao RM em ${U.fmtDataHora(rr.escalacao.em)}, com o diagnóstico anexado à RR.</div>`;
    } else if (rr.estado === 'alocada') {
      diag = `<div class="caixa ok">Alocada para ${esc(r ? `${r.nome} (${r.id})` : rr.recurso)}.</div>`;
    } else {
      diag = '<div class="caixa">A RR ainda não passou pela automação: faltam datas. Complete a RR para a automação tentar.</div>';
    }

    const acoes = (rr.estado === 'falhou' || rr.estado === 'bloqueada')
      ? `<h3>Todas as ações</h3><div class="acoes-lista">${['corrigir', 'trocar_datas', 'escalar', 'chamado'].map((a) => {
        const rec = D.recomendadas(dg).includes(a);
        return `<button type="button" class="botao ${rec ? 'primario' : 'secundario'} pequeno" data-acao="${a}" data-rr="${rr.id}" data-key="det-${a}">${D.ACOES[a]}${rec ? ' (recomendada)' : ''}</button>`;
      }).join('')}</div>`
      : rr.estado === 'escalada'
        ? `<div class="acoes-lista"><button type="button" class="botao secundario pequeno" data-desfazer="${rr.id}" data-key="det-desf">Desfazer escalação</button></div>`
        : rr.estado === 'nao_tentada'
          ? `<div class="acoes-lista"><button type="button" class="botao primario pequeno" data-acao="corrigir" data-rr="${rr.id}" data-key="det-completar">Completar a RR</button></div>` : '';

    $('#gaveta-conteudo').innerHTML = `
      <div class="gaveta-topo">
        <div><h2 id="gaveta-titulo" tabindex="-1">${rr.id}</h2><span class="sub">${esc(p.nome)}</span></div>
        <button type="button" class="botao discreto" data-fechar-detalhe data-key="det-fechar" aria-label="Fechar o detalhe">Fechar ✕</button>
      </div>
      ${seloEstado(rr)}
      <dl class="ficha">
        <div><dt>Papel</dt><dd>${esc(rr.papel)}</dd></div>
        <div><dt>Skill</dt><dd>${esc(rr.skill)}</dd></div>
        <div><dt>Região</dt><dd>${esc(rr.regiao)}</dd></div>
        <div><dt>Datas</dt><dd>${U.fmtData(rr.inicio)} a ${U.fmtData(rr.fim)}</dd></div>
        <div><dt>Início</dt><dd>${textoDias(diasAteInicio(rr))}</dd></div>
        <div><dt>Tier do projeto</dt><dd>${p.tier ? esc(p.tier) : '<em>não definido</em>'}</dd></div>
      </dl>
      <h3>Diagnóstico</h3>
      ${diag}
      ${rr.chamadoEm ? `<p class="sub ok">Chamado preparado em ${U.fmtDataHora(rr.chamadoEm)}.</p>` : ''}
      ${acoes}
      <h3>Tentativas da automação</h3>
      ${rr.tentativas.length ? `<ol class="tentativas">${rr.tentativas.slice().reverse().map((t) => `
        <li><span class="selo selo-${t.resultado === 'sucesso' ? 'alocada' : t.resultado === 'bloqueada' ? 'bloqueada' : 'falhou'}">${t.resultado === 'sucesso' ? 'Sucesso' : t.resultado === 'bloqueada' ? 'Bloqueada' : 'Falha'}</span>
          ${U.fmtDataHora(t.quando)}<span class="mensagem">“${esc(t.mensagem)}”</span></li>`).join('')}</ol>` : '<p class="sub">Nenhuma tentativa.</p>'}`;
    g.hidden = false;
    document.body.classList.add('com-gaveta');
    document.querySelectorAll('#linhas tr').forEach((tr) => tr.classList.toggle('selecionada', tr.id === `linha-${id}`));
  }

  function abrirDetalhe(id) {
    ui.detalhe = id;
    renderDetalhe(id);
    $('#gaveta-titulo').focus();
  }
  function fecharDetalhe() {
    const id = ui.detalhe;
    ui.detalhe = null;
    $('#gaveta').hidden = true;
    document.body.classList.remove('com-gaveta');
    document.querySelectorAll('#linhas tr.selecionada').forEach((tr) => tr.classList.remove('selecionada'));
    const volta = id && document.querySelector(`[data-key="id-${CSS.escape(id)}"]`);
    if (volta) volta.focus();
  }

  /* ---------- ações (spec 004) ---------- */

  const dlg = $('#dlg');

  function abrirDialogo(html, aoConfirmar) {
    dlg.innerHTML = html;
    dlg.showModal();
    const form = dlg.querySelector('form');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (ev.submitter && ev.submitter.value === 'cancelar') { dlg.close(); return; }
      const ok = aoConfirmar(new FormData(form), form, ev.submitter);
      if (ok !== false) dlg.close();
    });
    const primeiro = dlg.querySelector('[autofocus]') || dlg.querySelector('input, select, textarea, button');
    if (primeiro) primeiro.focus();
  }

  function cabecalhoDialogo(titulo, rr) {
    const p = projeto(rr.projeto);
    return `<h2 id="dlg-titulo">${titulo}</h2>
      <p class="sub">${rr.id} · ${esc(p.nome)} · ${esc(rr.papel)}, ${esc(rr.skill)}, ${esc(rr.regiao)} · ${U.fmtData(rr.inicio)} a ${U.fmtData(rr.fim)}</p>`;
  }

  function botoesDialogo(confirmar) {
    return `<div class="dlg-botoes">
      <button type="submit" value="cancelar" class="botao discreto" formnovalidate>Cancelar</button>
      <button type="submit" value="ok" class="botao primario">${confirmar}</button>
    </div>`;
  }

  function concluir(rr, acao, dg, mensagem, tom) {
    const recs = D.recomendadas(dg);
    PJ.med.acaoConcluida({
      acao, rr: rr.id,
      recomendada: recs.includes(D.acaoBase(acao)),
      causas: dg && dg.causas ? dg.causas.map((c) => c.causa) : []
    });
    render();
    toast(mensagem, tom);
  }

  function resultadoTentativa(rr, t) {
    if (t.resultado === 'sucesso') {
      const r = recurso(t.recurso);
      return [`${rr.id} alocada para ${r.nome} (${r.id}).`, 'ok'];
    }
    return [`${rr.id}: a nova tentativa ${t.resultado === 'bloqueada' ? 'foi bloqueada' : 'falhou'}. Veja o novo diagnóstico na lista.`, 'erro'];
  }

  function novaTentativa(rr) {
    if (rr.recurso) PJ.sim.liberar(E, rr);
    return PJ.sim.tentar(E, rr, E.config.agora);
  }

  function estadoAtualPermite(rr) {
    if (rr.estado === 'falhou' || rr.estado === 'bloqueada' || rr.estado === 'nao_tentada') return true;
    toast(`${rr.id} não está mais em falha (estado atual: ${ESTADOS[rr.estado]}). Nada foi feito.`, 'erro');
    return false;
  }

  const ACOES_UI = {
    corrigir(rr, dg) {
      const campo = dg && dg.causas && dg.causas[0] && dg.causas[0].campo;
      const ev = dg && dg.causas && dg.causas[0] && dg.causas[0].causa === 'erro_rr' ? dg.causas[0].evidencias[0] : '';
      const todosSkills = [...new Set(Object.values(E.papelSkills).flat())];
      const opcoesSkill = (papel, atual) => {
        const comuns = E.papelSkills[papel] || [];
        const resto = todosSkills.filter((s) => !comuns.includes(s));
        return `<optgroup label="Comuns para ${esc(papel)}">${comuns.map((s) => `<option${s === atual ? ' selected' : ''}>${esc(s)}</option>`).join('')}</optgroup>
          <optgroup label="Outros">${resto.map((s) => `<option${s === atual ? ' selected' : ''}>${esc(s)}</option>`).join('')}</optgroup>`;
      };
      const marca = (c) => (campo === c ? ' destaque' : '');
      abrirDialogo(`<form method="dialog" novalidate>
        ${cabecalhoDialogo(rr.estado === 'nao_tentada' ? 'Completar a RR' : 'Corrigir a RR', rr)}
        ${ev ? `<p class="caixa alerta">${esc(ev)}</p>` : ''}
        <div class="campos">
          <label class="campo${marca('papel')}">Papel
            <select name="papel" id="c-papel">${Object.keys(E.papelSkills).map((p) => `<option${p === rr.papel ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
          <label class="campo${marca('skill')}">Skill
            <select name="skill" id="c-skill"${campo === 'skill' ? ' autofocus' : ''}>${opcoesSkill(rr.papel, rr.skill)}</select>
            ${campo === 'skill' ? '<span class="dica-campo">Campo apontado pela evidência</span>' : ''}</label>
          <label class="campo${marca('regiao')}">Região
            <select name="regiao">${E.regioes.map((r) => `<option${r === rr.regiao ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
          <label class="campo${marca('inicio')}">Início
            <input type="date" name="inicio" value="${rr.inicio || ''}" required></label>
          <label class="campo">Fim
            <input type="date" name="fim" value="${rr.fim || ''}" required></label>
        </div>
        <p class="erro-form" id="erro-form" role="alert"></p>
        <p class="sub">Ao salvar, a automação tenta alocar de novo na hora.</p>
        ${botoesDialogo('Salvar e tentar de novo')}
      </form>`, (fd) => {
        const novo = Object.fromEntries(fd.entries());
        const erro = !novo.inicio || !novo.fim ? 'Preencha as datas de início e de fim.'
          : novo.fim < novo.inicio ? 'A data de fim não pode ser anterior à de início.'
            : novo.inicio < E.config.hoje ? 'A data de início não pode estar no passado.' : '';
        if (erro) { $('#erro-form').textContent = erro; return false; }
        if (!estadoAtualPermite(rr)) return true;
        Object.assign(rr, { papel: novo.papel, skill: novo.skill, regiao: novo.regiao, inicio: novo.inicio, fim: novo.fim });
        const t = novaTentativa(rr);
        const [msg, tom] = resultadoTentativa(rr, t);
        concluir(rr, 'corrigir', dg, msg, tom);
        return true;
      });
      $('#c-papel').addEventListener('change', (ev) => { $('#c-skill').innerHTML = opcoesSkill(ev.target.value, $('#c-skill').value); });
    },

    trocar_datas(rr, dg, variante) {
      const foraHorario = variante === 'tentar_novamente' || (dg && dg.causas && dg.causas.some((c) => c.acao === 'tentar_novamente'));
      const sug = PJ.sim.sugerirDatas(E, rr);
      const horario = PJ.sim.dentroDoHorario(E.config, E.config.agora);
      const opMesmas = `<label class="opcao"><input type="radio" name="modo" value="mesmas"${foraHorario ? ' checked' : ''}>
          <span><strong>Tentar de novo com as mesmas datas</strong><span class="sub">${U.fmtData(rr.inicio)} a ${U.fmtData(rr.fim)} · agora, ${U.fmtDataHora(E.config.agora)}${horario ? ', dentro do horário da automação' : ', <strong>fora do horário da automação</strong>'}</span></span></label>`;
      const opSug = sug
        ? `<label class="opcao"><input type="radio" name="modo" value="sugestao"${!foraHorario ? ' checked' : ''}>
          <span><strong>Usar a sugestão: ${U.fmtData(sug.inicio)} a ${U.fmtData(sug.fim)}</strong>
          <span class="sub">Mesma duração (${sug.duracao} dias) · ${sug.livres} ${sug.livres === 1 ? 'recurso compatível livre' : 'recursos compatíveis livres'} nesse período · a sugestão não reserva o recurso</span></span></label>`
        : `<p class="caixa alerta">Não há período livre com recurso compatível nos próximos ${E.config.horizonteSugestaoDias} dias. Você pode informar outras datas ou escalar ao RM.</p>`;
      const opManual = `<label class="opcao"><input type="radio" name="modo" value="manual"${!sug && !foraHorario ? ' checked' : ''}>
          <span><strong>Informar outras datas</strong>
          <span class="datas-manuais"><label>Início <input type="date" name="inicio" value="${rr.inicio}"></label>
          <label>Fim <input type="date" name="fim" value="${rr.fim}"></label></span></span></label>`;
      abrirDialogo(`<form method="dialog" novalidate>
        ${cabecalhoDialogo(foraHorario ? 'Tentar de novo' : 'Trocar as datas e tentar de novo', rr)}
        <fieldset class="opcoes"><legend class="sr">Como tentar de novo</legend>
          ${foraHorario ? opMesmas + opSug : opSug + opMesmas}${opManual}
        </fieldset>
        ${!sug ? `<p><button type="submit" value="escalar" class="botao secundario pequeno" formnovalidate>Escalar ao RM em vez disso</button></p>` : ''}
        <p class="erro-form" id="erro-form" role="alert"></p>
        ${botoesDialogo('Confirmar e tentar de novo')}
      </form>`, (fd, form, submitter) => {
        if (submitter && submitter.value === 'escalar') { setTimeout(() => ACOES_UI.escalar(rr, dg), 0); return true; }
        const modo = fd.get('modo');
        if (!modo) { $('#erro-form').textContent = 'Escolha uma opção.'; return false; }
        let ini = rr.inicio; let fim = rr.fim;
        if (modo === 'sugestao') { ini = sug.inicio; fim = sug.fim; }
        if (modo === 'manual') {
          ini = fd.get('inicio'); fim = fd.get('fim');
          const erro = !ini || !fim ? 'Preencha as duas datas.' : fim < ini ? 'A data de fim não pode ser anterior à de início.' : ini < E.config.hoje ? 'A data de início não pode estar no passado.' : '';
          if (erro) { $('#erro-form').textContent = erro; return false; }
        }
        if (!estadoAtualPermite(rr)) return true;
        rr.inicio = ini; rr.fim = fim;
        const t = novaTentativa(rr);
        const [msg, tom] = resultadoTentativa(rr, t);
        concluir(rr, modo === 'mesmas' ? 'tentar_novamente' : 'trocar_datas', dg, msg, tom);
        return true;
      });
    },

    escalar(rr, dg) {
      const anexo = textoDiagnostico(rr, dg);
      abrirDialogo(`<form method="dialog">
        ${cabecalhoDialogo('Escalar ao RM', rr)}
        <p>A RR passa para o estado <strong>Escalada ao RM</strong> e sai do indicador "Com falha". O RM recebe a RR com este diagnóstico anexado, para não precisar investigar de novo:</p>
        <pre class="anexo">${esc(anexo)}</pre>
        <p class="sub">Você pode desfazer enquanto a RR não for alocada.</p>
        ${botoesDialogo('Escalar ao RM')}
      </form>`, () => {
        if (!estadoAtualPermite(rr)) return true;
        rr.escalacao = { em: E.config.agora, estadoAnterior: rr.estado, anexo };
        rr.estado = 'escalada';
        concluir(rr, 'escalar', dg, `${rr.id} escalada ao RM com o diagnóstico anexado.`, 'ok');
        toastDesfazer(rr);
        return true;
      });
    },

    chamado(rr, dg) {
      const texto = textoChamado(rr, dg);
      abrirDialogo(`<form method="dialog">
        ${cabecalhoDialogo('Preparar o chamado', rr)}
        <p>Texto montado por um modelo fixo, com a evidência. Copie e abra o chamado pelos canais de sempre: o PM Journey não abre o chamado.</p>
        <label class="campo largo">Texto do chamado
          <textarea name="texto" id="texto-chamado" rows="14" readonly>${esc(texto)}</textarea></label>
        <p class="sub" id="copiado" role="status"></p>
        ${botoesDialogo('Copiar o texto')}
      </form>`, () => {
        const area = $('#texto-chamado');
        const registrar = () => {
          if (rr.chamadoEm === E.config.agora) return; // já registrado nesta sessão do diálogo
          if (!estadoAtualPermite(rr)) return;
          rr.chamadoEm = E.config.agora;
          concluir(rr, 'chamado', dg, 'Chamado preparado. Cole o texto no sistema de chamados.', 'ok');
        };
        const sucesso = () => { dlg.close(); registrar(); };
        // Se a cópia automática falhar, o diálogo fica aberto com o texto selecionado (spec 004, edge cases).
        const falha = () => {
          area.focus(); area.select();
          $('#copiado').textContent = 'Não foi possível copiar automaticamente. O texto está selecionado: use Ctrl+C.';
          registrar();
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(texto).then(sucesso, falha);
        } else {
          area.focus(); area.select();
          let ok = false;
          try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          if (ok) sucesso(); else falha();
        }
        return false; // quem fecha é o sucesso
      });
    }
  };
  ACOES_UI.tentar_novamente = (rr, dg) => ACOES_UI.trocar_datas(rr, dg, 'tentar_novamente');

  function textoDiagnostico(rr, dg) {
    if (!dg || !dg.causas || !dg.causas.length) return `Diagnóstico indisponível. Mensagem original: "${rr.tentativas[rr.tentativas.length - 1].mensagem}"`;
    const linhas = [`Diagnóstico (${dg.origem === 'regra' ? 'regra fixa' : 'IA'}) de ${rr.id}:`];
    dg.causas.forEach((c, i) => {
      linhas.push(`${dg.causas.length > 1 ? `Causa possível ${i + 1}` : 'Causa provável'}: ${D.CAUSAS[c.causa]}`);
      c.evidencias.forEach((e) => linhas.push(`  - ${e}`));
    });
    linhas.push(`Resumo: ${dg.justificativa}`);
    return linhas.join('\n');
  }

  function textoChamado(rr, dg) {
    const p = projeto(rr.projeto);
    const c = dg && dg.causas && dg.causas.find((x) => x.acao === 'chamado');
    const ultima = rr.tentativas[rr.tentativas.length - 1];
    let pedido = 'Verificar por que a alocação automática não atende esta RR.';
    if (c && c.causa === 'prerequisito') {
      pedido = ultima.prerequisito === 'tier' ? 'Definir o tier do projeto, para liberar a alocação automática das RRs.' : `Cadastrar a taxa de custo da região ${rr.regiao} no projeto, para liberar a alocação automática.`;
    } else if (c && c.causa === 'plataforma') {
      const afetadas = carteira().filter((o) => o.tentativas.some((t) => t.mensagem === E.config.mensagens.tecnica && t.quando.slice(0, 10) === ultima.quando.slice(0, 10))).map((o) => o.id);
      pedido = `Verificar a falha ALOC-503 da automação de alocação e reprocessar as RRs afetadas: ${afetadas.join(', ')}.`;
    }
    const linhas = [
      `Assunto: Alocação automática ${rr.estado === 'bloqueada' ? 'bloqueada' : 'com falha'}: ${rr.id} (${p.nome})`,
      '',
      `RR: ${rr.id}`,
      `Projeto: ${p.nome}`,
      `Pedido: ${rr.papel} · ${rr.skill} · ${rr.regiao} · ${U.fmtData(rr.inicio)} a ${U.fmtData(rr.fim)}`,
      `Causa provável: ${c ? D.CAUSAS[c.causa] : 'não identificada'}${dg && dg.origem === 'regra' ? ' (identificada por regra fixa)' : ''}`,
      'Evidência:'
    ];
    (c ? c.evidencias : ['Sem diagnóstico disponível.']).forEach((e) => linhas.push(`- ${e}`));
    linhas.push('Tentativas da automação:');
    rr.tentativas.forEach((t) => linhas.push(`- ${U.fmtDataHora(t.quando)}: ${t.resultado} ("${t.mensagem}")`));
    linhas.push('', `O que precisamos: ${pedido}`);
    return linhas.join('\n');
  }

  function desfazerEscalacao(id) {
    const rr = rrPorId(id);
    if (!rr || rr.estado !== 'escalada') return;
    rr.estado = rr.escalacao.estadoAnterior;
    rr.escalacao = null;
    render();
    toast(`Escalação de ${rr.id} desfeita. A RR voltou para "${ESTADOS[rr.estado]}".`, 'ok');
  }

  /* ---------- avisos ---------- */

  function toast(msg, tom) {
    const el = document.createElement('div');
    el.className = `toast tom-${tom || 'ok'}`;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 6000);
  }
  function toastDesfazer(rr) {
    const el = document.createElement('div');
    el.className = 'toast tom-neutro';
    el.innerHTML = `Mudou de ideia? <button type="button" class="link" data-desfazer="${rr.id}">Desfazer escalação de ${rr.id}</button>`;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 8000);
  }

  /* ---------- painel do POD ---------- */

  function renderPod() {
    const pod = $('#painel-pod');
    const regs = PJ.med.registros().slice(-8).reverse();
    const tarefa = PJ.med.tarefa;
    const plataformaAgora = PJ.sim.plataformaFalhando(E.config, E.config.agora);
    pod.innerHTML = `
      <div class="pod-topo"><h2 id="pod-titulo">Painel do POD</h2>
        <button type="button" class="botao discreto" id="pod-fechar">Fechar ✕</button></div>
      <p class="sub">Só para o moderador. Cliques aqui não contam na medição.</p>

      <h3>Tarefa do teste</h3>
      <div class="pod-linha">
        <label>Participante <input id="pod-part" value="${esc(ui.participante || 'P1')}" size="5"></label>
        <label>Tarefa <select id="pod-tarefa">${PJ.med.TAREFAS.map((t) => `<option value="${t.id}"${ui.tarefaSel === t.id ? ' selected' : ''}>${t.id} · ${esc(t.titulo)}</option>`).join('')}</select></label>
      </div>
      <p class="pod-enunciado" id="pod-enunciado">${esc((PJ.med.TAREFAS.find((t) => t.id === (ui.tarefaSel || 'T1')) || {}).enunciado || '')}</p>
      <div class="pod-linha">
        <button type="button" class="botao primario pequeno" id="pod-iniciar">${tarefa ? 'Reiniciar tarefa' : 'Iniciar tarefa'}</button>
        <button type="button" class="botao secundario pequeno" id="pod-ok"${tarefa ? '' : ' disabled'}>Concluiu sem ajuda</button>
        <button type="button" class="botao secundario pequeno" id="pod-ajuda"${tarefa ? '' : ' disabled'}>Concluiu com ajuda</button>
        <button type="button" class="botao discreto pequeno" id="pod-desistiu"${tarefa ? '' : ' disabled'}>Desistiu</button>
      </div>
      <p class="pod-status">${tarefa ? `<strong>${tarefa.id}</strong> em andamento · ${esc(tarefa.participante)} · ` : 'Nenhuma tarefa em andamento · '}<strong>${PJ.med.cliques}</strong> ${PJ.med.cliques === 1 ? 'clique' : 'cliques'} desde o início</p>

      <h3>Simulação</h3>
      <div class="pod-grade">
        <label>PM conectado <select id="pod-pm">${E.pms.map((p) => `<option value="${p.id}"${p.id === E.pmAtual ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
        <label>Horário simulado <input type="datetime-local" id="pod-agora" value="${E.config.agora}"></label>
        <label class="check"><input type="checkbox" id="pod-ia"${E.iaDisponivel ? ' checked' : ''}> IA disponível</label>
        <label class="check"><input type="checkbox" id="pod-plataforma"${plataformaAgora ? ' checked' : ''}> Falha da plataforma agora</label>
        <label class="check"><input type="checkbox" id="pod-gabarito"${ui.gabarito ? ' checked' : ''}> Mostrar gabarito</label>
      </div>
      <div class="pod-linha">
        <button type="button" class="botao secundario pequeno" id="pod-rodada">Rodar rodada do simulador</button>
        <button type="button" class="botao discreto pequeno" id="pod-restaurar">Restaurar dados iniciais</button>
      </div>

      <h3>Registros (${PJ.med.registros().length})</h3>
      ${regs.length ? `<table class="pod-regs"><thead><tr><th>Tarefa</th><th>RR</th><th>Ação</th><th>Rec.</th><th>Cliques</th><th>s</th><th>Desfecho</th></tr></thead><tbody>
        ${regs.map((r) => `<tr><td>${esc(r.participante)} ${esc(r.tarefa)}</td><td>${esc(r.rr)}</td><td>${esc(r.acao)}</td><td>${esc(r.recomendada)}</td><td>${r.cliques}</td><td>${r.segundos}</td><td>${esc(r.desfecho)}</td></tr>`).join('')}
      </tbody></table>` : '<p class="sub">Nenhum registro ainda.</p>'}
      <div class="pod-linha">
        <button type="button" class="botao secundario pequeno" id="pod-exportar">Exportar CSV</button>
        <button type="button" class="botao discreto pequeno" id="pod-limpar">Apagar registros</button>
      </div>`;
    pod.hidden = false;
  }

  function ligarPod() {
    const pod = $('#painel-pod');
    pod.addEventListener('click', (ev) => {
      const id = ev.target.id;
      if (id === 'pod-fechar') { ui.podAberto = false; pod.hidden = true; $('#abrir-pod').focus(); }
      if (id === 'pod-iniciar') {
        ui.participante = $('#pod-part').value.trim() || 'P1';
        ui.tarefaSel = $('#pod-tarefa').value;
        fecharDetalhe();
        ui.filtro = 'todos'; ui.projeto = 'todos';
        PJ.med.iniciarTarefa(ui.tarefaSel, ui.participante);
        render();
      }
      if (id === 'pod-ok') PJ.med.encerrarTarefa('concluiu sem ajuda');
      if (id === 'pod-ajuda') PJ.med.encerrarTarefa('concluiu com ajuda');
      if (id === 'pod-desistiu') PJ.med.encerrarTarefa('desistiu');
      if (id === 'pod-rodada') {
        const prontas = carteira().filter((r) => PJ.sim.pronta(r) && r.estado !== 'alocada' && r.estado !== 'escalada');
        prontas.sort((a, b) => a.inicio.localeCompare(b.inicio) || a.id.localeCompare(b.id)).forEach((r) => PJ.sim.tentar(E, r, E.config.agora));
        render();
        toast(`Rodada do simulador em ${U.fmtDataHora(E.config.agora)}: ${prontas.length} RRs tentadas.`, 'neutro');
      }
      if (id === 'pod-restaurar') { iniciar(); toast('Dados iniciais restaurados.', 'neutro'); }
      if (id === 'pod-exportar') PJ.med.exportar();
      if (id === 'pod-limpar' && confirm('Apagar todos os registros do teste guardados neste navegador?')) { PJ.med.limpar(); renderPod(); }
      if (['pod-ok', 'pod-ajuda', 'pod-desistiu'].includes(id)) renderPod();
    });
    pod.addEventListener('change', (ev) => {
      const id = ev.target.id;
      if (id === 'pod-tarefa') { ui.tarefaSel = ev.target.value; renderPod(); }
      if (id === 'pod-part') ui.participante = ev.target.value;
      if (id === 'pod-pm') { E.pmAtual = ev.target.value; fecharDetalhe(); render(); }
      if (id === 'pod-ia') { E.iaDisponivel = ev.target.checked; render(); }
      if (id === 'pod-gabarito') { ui.gabarito = ev.target.checked; render(); }
      if (id === 'pod-agora' && ev.target.value) { E.config.agora = ev.target.value.slice(0, 16); render(); }
      if (id === 'pod-plataforma') {
        const agora = E.config.agora;
        if (ev.target.checked) E.config.falhasPlataforma.push({ inicio: agora, fim: `${agora.slice(0, 10)}T23:59`, manual: true });
        else E.config.falhasPlataforma = E.config.falhasPlataforma.filter((p) => !(p.manual && agora >= p.inicio && agora <= p.fim));
        render();
      }
    });
  }

  /* ---------- eventos ---------- */

  function ligarEventos() {
    document.addEventListener('click', (ev) => {
      const el = ev.target.closest('[data-filtro], [data-detalhe], [data-acao], [data-desfazer], [data-fechar-detalhe]');
      if (!el || el.closest('#painel-pod')) return;
      if (el.dataset.filtro) {
        const f = el.dataset.filtro;
        ui.filtro = ui.filtro === f ? 'todos' : f; // segundo clique limpa (spec 002, FR-004)
        render();
        if (el.classList.contains('faixa-item')) $('#lista-titulo').focus();
      } else if (el.dataset.detalhe) {
        abrirDetalhe(el.dataset.detalhe);
      } else if (el.dataset.acao) {
        const rr = rrPorId(el.dataset.rr);
        const menu = el.closest('details');
        if (menu) menu.open = false;
        ACOES_UI[el.dataset.acao](rr, D.diagnosticar(E, rr));
      } else if (el.dataset.desfazer) {
        desfazerEscalacao(el.dataset.desfazer);
      } else if ('fecharDetalhe' in el.dataset) {
        fecharDetalhe();
      }
    });
    $('#filtro-projeto').addEventListener('change', (ev) => { ui.projeto = ev.target.value; render(); });
    $('#filtro-estado').addEventListener('change', (ev) => { ui.filtro = ev.target.value; render(); });
    $('#limpar-filtros').addEventListener('click', () => { ui.filtro = 'todos'; ui.projeto = 'todos'; render(); $('#lista-titulo').focus(); });
    $('#abrir-pod').addEventListener('click', () => { ui.podAberto = true; renderPod(); $('#pod-titulo').setAttribute('tabindex', '-1'); $('#pod-titulo').focus(); });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !dlg.open && ui.detalhe) fecharDetalhe();
      if (ev.altKey && (ev.key === 'p' || ev.key === 'P')) { ev.preventDefault(); $('#abrir-pod').click(); }
    });
    // Fecha menus "Outras ações" ao clicar fora.
    document.addEventListener('click', (ev) => {
      document.querySelectorAll('details.menu[open]').forEach((d) => { if (!d.contains(ev.target)) d.open = false; });
    });
    PJ.med.aoMudar(() => { if (ui.podAberto) renderPod(); });
  }

  function iniciar() {
    E = PJ.sim.criarEstado(PJ.dados);
    ui.filtro = 'todos'; ui.projeto = 'todos';
    if (ui.detalhe) fecharDetalhe();
    render();
  }

  PJ.med.instalar();
  ligarEventos();
  ligarPod();
  iniciar();
  if (new URLSearchParams(location.search).has('pod')) $('#abrir-pod').click();
})();
