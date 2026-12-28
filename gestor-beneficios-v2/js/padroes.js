// Configuração inicial. Tudo aqui (menos as fases) pode ser mudado em Configurações.
// O sistema cobre só a via administrativa do INSS: não existe fase judicial.
const FASES = [
  { id: 'atendimento', nome: 'Atendimento' }, { id: 'documentos', nome: 'Documentação' }, { id: 'inss', nome: 'No INSS' },
  { id: 'recurso', nome: 'Recurso administrativo' }, { id: 'concluido', nome: 'Resultado e cobrança' }, { id: 'arquivo', nome: 'Arquivo' },
];
const _e = (id, fase, nome, limite = 0, fluxo = '') => ({ id, fase, nome, limite, fluxo });
const _t = (id, nome, pontos) => ({ id, nome, pontos });
const _s = (id, nome, docs) => ({ id, nome, docs: ['Documento com foto e CPF', 'Comprovante de residência', 'Procuração assinada', ...docs] });
const PADRAO = {
  empresa: { nome: '', cnpj: '', endereco: '', cidade: '', uf: '', telefone: '', email: '' },
  usuarios: [{ id: 'u1', nome: 'Eu', cargo: '', cpf: '', email: '' }],
  metaFechamentos: 10, metaPontos: 1000,
  etapas: [
    _e('novo', 'atendimento', 'Novo contato', 3), _e('conversa', 'atendimento', 'Em conversa', 7), _e('proposta', 'atendimento', 'Proposta enviada', 7),
    _e('procuracao', 'documentos', 'Procuração pendente', 7), _e('docs', 'documentos', 'Aguardando documentos', 15, 'fx1'), _e('pronto', 'documentos', 'Pronto para protocolar', 3),
    _e('protocolado', 'inss', 'Protocolado', 0), _e('analise', 'inss', 'Em análise', 60), _e('exigencia', 'inss', 'Em exigência', 20), _e('pericia', 'inss', 'Perícia ou avaliação', 45),
    _e('preparar', 'recurso', 'Preparando recurso', 15), _e('crps', 'recurso', 'Aguardando o CRPS', 180),
    _e('concedido', 'concluido', 'Concedido', 15), _e('cobranca', 'concluido', 'Em cobrança', 45),
    _e('arquivado', 'arquivo', 'Encerrado'), _e('advogado', 'arquivo', 'Encaminhado a advogado'), _e('desistiu', 'arquivo', 'Desistência'),
  ],
  tipos: [
    _t('atender', 'Atender cliente novo', 15), _t('docs', 'Conferir documentos', 20), _t('cobrardocs', 'Cobrar documentos do cliente', 8), _t('cnis', 'Conferir CNIS', 40),
    _t('protocolar', 'Protocolar requerimento', 40), _t('acompanhar', 'Consultar andamento no Meu INSS', 8), _t('exigencia', 'Cumprir exigência', 60),
    _t('pericia', 'Perícia ou avaliação social', 20), _t('recurso', 'Recurso administrativo', 120), _t('avisar', 'Avisar o cliente', 8), _t('cobrar', 'Cobrar pagamento', 10), _t('outro', 'Outra tarefa', 10),
  ],
  fluxos: [
    { id: 'fx1', nome: 'Reunir documentos', passos: [{ tipo: 'cobrardocs', resp: '', dias: 1 }, { tipo: 'docs', resp: '', dias: 5 }, { tipo: 'cnis', resp: '', dias: 6 }] },
    { id: 'fx2', nome: 'Protocolar e acompanhar', passos: [{ tipo: 'protocolar', resp: '', dias: 2 }, { tipo: 'avisar', resp: '', dias: 2 }, { tipo: 'acompanhar', resp: '', dias: 15 }] },
  ],
  servicos: [
    _s('idade', 'Aposentadoria por idade', ['Carteiras de trabalho', 'Carnês ou guias de contribuição']),
    _s('tempo', 'Aposentadoria por tempo de contribuição', ['Carteiras de trabalho', 'Carnês ou guias de contribuição', 'PPP, se houver atividade especial']),
    _s('rural', 'Aposentadoria rural', ['Autodeclaração rural', 'Provas da atividade rural']),
    _s('bpcidoso', 'BPC/LOAS idoso', ['CadÚnico atualizado', 'Documentos de todos da casa', 'Comprovantes de renda da família']),
    _s('bpcdef', 'BPC/LOAS pessoa com deficiência', ['CadÚnico atualizado', 'Documentos de todos da casa', 'Comprovantes de renda da família', 'Laudos e exames médicos']),
    _s('incapacidade', 'Benefício por incapacidade', ['Atestado médico com CID e prazo', 'Laudos e exames', 'Carteiras de trabalho']),
    _s('maternidade', 'Salário-maternidade', ['Certidão de nascimento ou atestado', 'Carteiras de trabalho']),
    _s('pensao', 'Pensão por morte', ['Certidão de óbito', 'Documentos do falecido', 'Prova de dependência ou união']),
    _s('cnis', 'Acerto de dados no CNIS', ['Carteiras de trabalho', 'Comprovantes de vínculo ou recolhimento']),
    _s('outro', 'Outro pedido ao INSS', []),
  ],
  origens: ['Indicação', 'WhatsApp', 'Instagram', 'Google', 'Passou no local', 'Parceiro'],
  categorias: { receita: ['Honorários', 'Entrada', 'Outras receitas'], despesa: ['Aluguel e contas', 'Equipe', 'Impostos', 'Cartório e cópias', 'Divulgação', 'Sistemas', 'Outras despesas'] },
  categoriasModelo: ['Procuração', 'Contrato', 'Declaração', 'Requerimento', 'Recurso', 'Outro'],
};
// Movimentações do INSS e o que cada uma sugere. "prazo" em dias corridos a partir da ciência.
const MOVS = {
  protocolo: { nome: 'Protocolo feito', etapa: 'protocolado', tipo: 'acompanhar', prazo: 15 },
  analise: { nome: 'Em análise', etapa: 'analise' },
  exigencia: { nome: 'Exigência aberta', etapa: 'exigencia', tipo: 'exigencia', prazo: 30, fatal: true },
  cumprida: { nome: 'Exigência cumprida', etapa: 'analise' },
  pericia: { nome: 'Perícia ou avaliação agendada', etapa: 'pericia', tipo: 'pericia', evento: true },
  concedido: { nome: 'Benefício concedido', etapa: 'concedido', tipo: 'avisar', prazo: 1, resultado: 'Concedido' },
  indeferido: { nome: 'Pedido indeferido', etapa: 'preparar', tipo: 'recurso', prazo: 30, fatal: true, resultado: 'Indeferido' },
  recurso: { nome: 'Recurso protocolado', etapa: 'crps', tipo: 'acompanhar', prazo: 30 },
  pericia_feita: { nome: 'Perícia realizada', etapa: 'analise' },
  pericia_falta: { nome: 'Faltou à perícia', tipo: 'pericia', evento: true, opcional: true },
  parcial: { nome: 'Concedido em parte', etapa: 'concedido', tipo: 'recurso', prazo: 30, fatal: true, resultado: 'Concedido em parte' },
  arquivado: { nome: 'Encerrado por falta de documento', resultado: 'Arquivado pelo INSS' },
  recurso_sim: { nome: 'Recurso aceito', etapa: 'concedido', tipo: 'avisar', prazo: 1, resultado: 'Concedido' },
  recurso_nao: { nome: 'Recurso negado', etapa: 'preparar', tipo: 'recurso', prazo: 30, fatal: true, resultado: 'Indeferido' },
  obs: { nome: 'Anotação' }, msg: { nome: 'Mensagem enviada', oculto: true },
};
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
