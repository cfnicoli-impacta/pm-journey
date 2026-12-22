/*
 * Dados 100% sintéticos do protótipo (AGENTS.md, seção 1).
 * Nomes de pessoas, projetos, recursos e mensagens foram inventados pelo POD.
 *
 * Cobertura das 6 causas do AI Canvas (spec 001, US3):
 *   erro na RR ............. RR-1002
 *   skills desatualizados .. RR-1003 (e 2ª causa da RR-1009)
 *   sem agenda nas datas ... RR-1001, RR-1009, RR-2003
 *   pré-requisito ausente .. RR-1004 (tier), RR-1005 (taxa de custo)
 *   fora do horário ........ RR-1006
 *   falha da plataforma .... RR-1007, RR-1008
 * O campo `causaEsperada` é o gabarito: só aparece no painel do POD (spec 001, FR-017).
 */
window.PJ = window.PJ || {};

PJ.dados = {
  config: {
    hoje: '2027-01-11', // segunda-feira; data fixa para o teste ser reproduzível
    agora: '2027-01-11T10:12',
    automacao: { inicio: '07:00', fim: '19:00', diasUteis: true },
    falhasPlataforma: [{ inicio: '2027-01-11T08:00', fim: '2027-01-11T09:00' }],
    horizonteSugestaoDias: 60,
    skillsDesatualizadosDias: 180,
    mensagens: {
      generica: 'Nenhum candidato encontrado para esta requisição.',
      tecnica: 'Erro interno ALOC-503: tempo esgotado ao consultar a disponibilidade dos recursos.',
      tier: 'Pré-requisito do projeto ausente: tier não definido.',
      taxa: 'Pré-requisito do projeto ausente: taxa de custo não cadastrada para a região {regiao}.'
    }
  },

  // Skills que cada papel usa. Serve para detectar "skill incoerente com o papel".
  papelSkills: {
    'Desenvolvedor': ['Integração', 'Desenvolvimento backend', 'Front-end'],
    'Consultor Funcional': ['CRM Vendas', 'CRM Atendimento', 'Treinamento'],
    'Analista de Dados': ['Migração de dados', 'Analytics'],
    'Arquiteto de Soluções': ['Integração', 'Arquitetura de dados']
  },
  regioes: ['Brasil', 'Portugal', 'México'],

  pms: [
    { id: 'pm1', nome: 'Ana Ribeiro' },
    { id: 'pm2', nome: 'Bruno Teixeira' }
  ],

  projetos: [
    { id: 'ATL', nome: 'Atlas · Implantação de CRM', pm: 'pm1', tier: 'Ouro', taxas: ['Brasil', 'Portugal'] },
    { id: 'BOR', nome: 'Boreal · Migração de dados', pm: 'pm1', tier: 'Prata', taxas: ['Brasil', 'Portugal'] },
    { id: 'COB', nome: 'Cobalto · Suporte pós-implantação', pm: 'pm1', tier: 'Prata', taxas: ['Brasil'] },
    { id: 'DEL', nome: 'Delta · Integração com ERP', pm: 'pm1', tier: null, taxas: ['Brasil'] },
    { id: 'EST', nome: 'Estrela · Portal do cliente', pm: 'pm2', tier: 'Ouro', taxas: ['Brasil'] }
  ],

  recursos: [
    { id: 'R-01', nome: 'Carla Mendes', papel: 'Desenvolvedor', regiao: 'Brasil', skills: ['Integração', 'Desenvolvimento backend'], skillsAtualizados: '2026-11-20', agenda: [{ inicio: '2027-01-04', fim: '2027-01-31' }] },
    { id: 'R-02', nome: 'Diego Prado', papel: 'Desenvolvedor', regiao: 'Brasil', skills: ['Integração'], skillsAtualizados: '2026-10-02', agenda: [{ inicio: '2026-12-01', fim: '2027-02-05' }] },
    { id: 'R-03', nome: 'Elisa Rocha', papel: 'Desenvolvedor', regiao: 'Portugal', skills: ['Front-end'], skillsAtualizados: '2026-12-01', agenda: [] },
    { id: 'R-04', nome: 'Fábio Nunes', papel: 'Consultor Funcional', regiao: 'Brasil', skills: ['CRM Vendas', 'Treinamento'], skillsAtualizados: '2026-12-10', agenda: [] },
    { id: 'R-05', nome: 'Gabriela Lima', papel: 'Consultor Funcional', regiao: 'Brasil', skills: ['CRM Atendimento'], skillsAtualizados: '2026-09-15', agenda: [] },
    { id: 'R-06', nome: 'Hugo Alves', papel: 'Consultor Funcional', regiao: 'Brasil', skills: ['CRM Vendas', 'CRM Atendimento'], skillsAtualizados: '2026-08-01', agenda: [{ inicio: '2027-01-11', fim: '2027-01-20' }] },
    { id: 'R-07', nome: 'Isabela Costa', papel: 'Analista de Dados', regiao: 'Portugal', skills: ['Analytics'], skillsAtualizados: '2025-03-10', agenda: [] },
    { id: 'R-08', nome: 'João Pires', papel: 'Analista de Dados', regiao: 'Portugal', skills: ['Analytics'], skillsAtualizados: '2025-05-22', agenda: [] },
    { id: 'R-09', nome: 'Lara Antunes', papel: 'Analista de Dados', regiao: 'Portugal', skills: ['Analytics'], skillsAtualizados: '2025-01-15', agenda: [] },
    { id: 'R-10', nome: 'Marcos Teles', papel: 'Analista de Dados', regiao: 'Brasil', skills: ['Analytics'], skillsAtualizados: '2026-11-01', agenda: [] },
    { id: 'R-11', nome: 'Natália Freitas', papel: 'Arquiteto de Soluções', regiao: 'Brasil', skills: ['Arquitetura de dados', 'Integração'], skillsAtualizados: '2026-12-05', agenda: [] },
    { id: 'R-12', nome: 'Otávio Reis', papel: 'Arquiteto de Soluções', regiao: 'Brasil', skills: ['Arquitetura de dados'], skillsAtualizados: '2025-06-01', agenda: [] },
    { id: 'R-13', nome: 'Paula Viana', papel: 'Arquiteto de Soluções', regiao: 'Brasil', skills: ['Arquitetura de dados'], skillsAtualizados: '2025-02-11', agenda: [] }
  ],

  /*
   * `tentativas`: horários em que o simulador tenta alocar a RR ao carregar o protótipo,
   * em ordem cronológica global. É o histórico que o PM encontra ao abrir a tela.
   */
  rrs: [
    // Alocadas (processadas primeiro, às 07:30)
    { id: 'RR-1012', projeto: 'ATL', papel: 'Consultor Funcional', skill: 'CRM Vendas', regiao: 'Brasil', inicio: '2027-01-18', fim: '2027-02-12', tentativas: ['2027-01-11T07:30'], causaEsperada: 'alocada' },
    { id: 'RR-1013', projeto: 'BOR', papel: 'Arquiteto de Soluções', skill: 'Arquitetura de dados', regiao: 'Brasil', inicio: '2027-01-12', fim: '2027-03-31', tentativas: ['2027-01-11T07:30'], causaEsperada: 'alocada' },
    { id: 'RR-1014', projeto: 'ATL', papel: 'Desenvolvedor', skill: 'Front-end', regiao: 'Portugal', inicio: '2027-02-01', fim: '2027-02-26', tentativas: ['2027-01-11T07:30'], causaEsperada: 'alocada' },
    { id: 'RR-2001', projeto: 'EST', papel: 'Consultor Funcional', skill: 'CRM Vendas', regiao: 'Brasil', inicio: '2027-03-01', fim: '2027-03-31', tentativas: ['2027-01-11T07:30'], causaEsperada: 'alocada' },
    { id: 'RR-2002', projeto: 'EST', papel: 'Analista de Dados', skill: 'Analytics', regiao: 'Brasil', inicio: '2027-03-01', fim: '2027-03-20', tentativas: ['2027-01-11T07:30'], causaEsperada: 'alocada' },

    // Falhas
    { id: 'RR-1001', projeto: 'ATL', papel: 'Desenvolvedor', skill: 'Integração', regiao: 'Brasil', inicio: '2027-01-14', fim: '2027-01-29', tentativas: ['2027-01-11T07:35'], causaEsperada: 'sem_agenda' },
    { id: 'RR-1002', projeto: 'ATL', papel: 'Consultor Funcional', skill: 'Desenvolvimento backend', regiao: 'Brasil', inicio: '2027-01-25', fim: '2027-02-19', tentativas: ['2027-01-08T15:10', '2027-01-11T07:35'], causaEsperada: 'erro_rr' },
    { id: 'RR-1003', projeto: 'BOR', papel: 'Analista de Dados', skill: 'Migração de dados', regiao: 'Portugal', inicio: '2027-01-25', fim: '2027-03-19', tentativas: ['2027-01-11T07:40'], causaEsperada: 'skills_desatualizados' },
    { id: 'RR-1004', projeto: 'DEL', papel: 'Arquiteto de Soluções', skill: 'Integração', regiao: 'Brasil', inicio: '2027-01-15', fim: '2027-03-15', tentativas: ['2027-01-11T07:40'], causaEsperada: 'prerequisito' },
    { id: 'RR-1005', projeto: 'COB', papel: 'Consultor Funcional', skill: 'CRM Atendimento', regiao: 'México', inicio: '2027-01-20', fim: '2027-02-19', tentativas: ['2027-01-11T07:45'], causaEsperada: 'prerequisito' },
    { id: 'RR-1006', projeto: 'COB', papel: 'Consultor Funcional', skill: 'CRM Atendimento', regiao: 'Brasil', inicio: '2027-01-13', fim: '2027-02-10', tentativas: ['2027-01-10T21:40'], causaEsperada: 'fora_horario' },
    { id: 'RR-1007', projeto: 'BOR', papel: 'Desenvolvedor', skill: 'Front-end', regiao: 'Portugal', inicio: '2027-01-13', fim: '2027-01-29', tentativas: ['2027-01-11T08:20'], causaEsperada: 'plataforma' },
    { id: 'RR-1008', projeto: 'ATL', papel: 'Analista de Dados', skill: 'Analytics', regiao: 'Brasil', inicio: '2027-01-18', fim: '2027-02-26', tentativas: ['2027-01-11T08:35'], causaEsperada: 'plataforma' },
    { id: 'RR-1009', projeto: 'COB', papel: 'Arquiteto de Soluções', skill: 'Integração', regiao: 'Brasil', inicio: '2027-01-19', fim: '2027-02-26', tentativas: ['2027-01-11T07:50'], causaEsperada: 'sem_agenda + skills_desatualizados' },
    { id: 'RR-2003', projeto: 'EST', papel: 'Desenvolvedor', skill: 'Integração', regiao: 'Brasil', inicio: '2027-01-12', fim: '2027-01-22', tentativas: ['2027-01-11T07:50'], causaEsperada: 'sem_agenda' },

    // Escalada ao RM pelo PM numa sessão anterior (spec 004, US4)
    { id: 'RR-1011', projeto: 'BOR', papel: 'Desenvolvedor', skill: 'Desenvolvimento backend', regiao: 'Brasil', inicio: '2027-01-20', fim: '2027-02-20', tentativas: ['2027-01-08T07:30'], escaladaEm: '2027-01-08T11:20', causaEsperada: 'sem_agenda' },

    // Não tentada: datas incompletas, ainda não está pronta para alocação
    { id: 'RR-1015', projeto: 'ATL', papel: 'Consultor Funcional', skill: 'Treinamento', regiao: 'Brasil', inicio: '2027-02-15', fim: null, tentativas: [], causaEsperada: 'nao_tentada' }
  ]
};
