/*
 * Medição do teste do protótipo (métrica principal do PRD e spec 004, US6).
 * Conta os cliques do PM desde o início da tarefa (ou desde a última ação concluída)
 * até a ação concluída. Digitação não conta. Cliques no painel do POD não contam.
 * Os registros ficam só no navegador (localStorage) e são exportados pelo POD.
 */
window.PJ = window.PJ || {};

PJ.med = (function () {
  const CHAVE = 'pmj-prototipo-registros';

  // Tarefas do roteiro (docs/produto/discovery/roteiro-teste-prototipo.md).
  // O enunciado é lido pelo moderador; não cita a causa, para não induzir.
  const TAREFAS = [
    { id: 'T1', titulo: 'Panorama da carteira', rr: null, enunciado: 'Sem ajuda, diga quantas RRs da sua carteira falharam e qual delas começa primeiro.', manual: true },
    { id: 'T2', titulo: 'RR do Atlas (Desenvolvedor)', rr: 'RR-1001', enunciado: 'A RR de Desenvolvedor do projeto Atlas que começa em 14/01 não foi alocada. Descubra por quê e resolva.' },
    { id: 'T3', titulo: 'RR do Atlas (Consultor)', rr: 'RR-1002', enunciado: 'A RR de Consultor Funcional do projeto Atlas que começa em 25/01 não foi alocada. Descubra por quê e resolva.' },
    { id: 'T4', titulo: 'RR parada no Delta', rr: 'RR-1004', enunciado: 'Uma RR do projeto Delta está parada. Faça o que for preciso para destravá-la.' },
    { id: 'T5', titulo: 'RR do Boreal (Analista)', rr: 'RR-1003', enunciado: 'A RR de Analista de Dados do projeto Boreal não foi alocada. Descubra por quê e resolva.' },
    { id: 'T6', titulo: 'RR do Cobalto (Arquiteto)', rr: 'RR-1009', enunciado: 'A RR de Arquiteto do projeto Cobalto não foi alocada. O que você faria? Faça.' },
    { id: 'T7', titulo: 'RR do Cobalto (Consultor, Brasil)', rr: 'RR-1006', enunciado: 'A RR de Consultor Funcional do projeto Cobalto, no Brasil, não foi alocada. Descubra por quê e resolva.' },
    { id: 'T8', titulo: 'Falhas do Boreal e do Atlas hoje cedo', rr: 'RR-1007', enunciado: 'Duas RRs falharam hoje entre 8h e 9h. Descubra por quê e resolva uma delas.' }
  ];

  const s = {
    cliques: 0,
    inicio: performance.now(),
    tarefa: null, // { id, participante, inicio }
    ouvintes: []
  };

  function registros() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { return []; }
  }
  function salvar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) { /* navegador sem localStorage: segue sem gravar */ }
  }
  function avisar() { s.ouvintes.forEach((f) => f()); }

  function reiniciarContagem() { s.cliques = 0; s.inicio = performance.now(); avisar(); }

  function contaComoClique(alvo) {
    if (!alvo || alvo.closest('#painel-pod, [data-sem-clique]')) return false;
    const el = alvo.closest('button, a[href], summary, input[type=radio], input[type=checkbox], input[type=date], [data-clique]');
    return Boolean(el) && !el.disabled;
  }

  function instalar() {
    document.addEventListener('click', (ev) => {
      if (contaComoClique(ev.target)) { s.cliques++; avisar(); }
    }, true);
    // <select>: conta a escolha, não a abertura da lista.
    document.addEventListener('change', (ev) => {
      if (ev.target.matches('select') && !ev.target.closest('#painel-pod')) { s.cliques++; avisar(); }
    }, true);
  }

  function iniciarTarefa(id, participante) {
    s.tarefa = { id, participante: participante || '—', inicio: new Date().toISOString() };
    reiniciarContagem();
  }

  function gravar(dados) {
    const lista = registros();
    lista.push(Object.assign({
      quando: new Date().toISOString(),
      participante: s.tarefa ? s.tarefa.participante : '—',
      tarefa: s.tarefa ? s.tarefa.id : '(livre)',
      cliques: s.cliques,
      segundos: Math.round((performance.now() - s.inicio) / 1000)
    }, dados));
    salvar(lista);
  }

  /* Chamado pela aplicação quando o PM conclui uma ação (spec 004, FR-013). */
  function acaoConcluida({ acao, rr, recomendada, causas }) {
    gravar({ rr, acao, recomendada: recomendada ? 'sim' : 'não', causas: (causas || []).join(' + '), desfecho: 'ação concluída' });
    if (s.tarefa) s.tarefa = null;
    reiniciarContagem();
  }

  /* Encerramento manual pelo moderador (tarefas sem ação, desistência ou ajuda). */
  function encerrarTarefa(desfecho) {
    if (!s.tarefa) return;
    gravar({ rr: '', acao: '', recomendada: '', causas: '', desfecho });
    s.tarefa = null;
    reiniciarContagem();
  }

  function paraCSV(lista) {
    const cols = ['quando', 'participante', 'tarefa', 'rr', 'acao', 'recomendada', 'causas', 'cliques', 'segundos', 'desfecho'];
    const linha = (o) => cols.map((c) => `"${String(o[c] ?? '').replace(/"/g, '""')}"`).join(';');
    return [cols.join(';')].concat(lista.map(linha)).join('\n');
  }

  function exportar() {
    const blob = new Blob(['\ufeff' + paraCSV(registros())], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `teste-prototipo-${new Date().toISOString().slice(0, 10)}.csv`;
    (document.getElementById('painel-pod') || document.body).appendChild(a); // dentro do painel: não conta como clique
    a.click();
    a.remove();
  }

  function limpar() { salvar([]); avisar(); }

  return {
    TAREFAS, instalar, iniciarTarefa, encerrarTarefa, acaoConcluida, registros, exportar, limpar,
    get cliques() { return s.cliques; },
    get tarefa() { return s.tarefa; },
    aoMudar(f) { s.ouvintes.push(f); }
  };
})();
