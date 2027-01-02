// Painel lateral: fichas (caso) e formulários. D[nome](args) -> { titulo, corpo, pe, salvar }.
function F(k, rot, tipo = 'text', val = '', o = {}) {
  const id = 'c-' + k, at = `id="${id}" name="${k}"${o.req ? ' required' : ''}${o.at ? ' ' + o.at : ''}`;
  if (tipo === 'check') return `<div class="campo ck ${o.w || ''}"><input type="checkbox" ${at}${val ? ' checked' : ''}><label for="${id}">${rot}</label></div>`;
  const c = tipo === 'select' ? `<select ${at}>${opts(o.op, val, o.vazio)}</select>` : tipo === 'area' ? `<textarea ${at} rows="${o.r || 3}">${esc(val)}</textarea>` : `<input type="${tipo}" ${at} value="${esc(val)}" autocomplete="off">`;
  return `<div class="campo ${o.w || ''}"><label for="${id}">${rot}${o.req ? ' *' : ''}</label>${c}${o.dica ? `<small>${o.dica}</small>` : ''}</div>`;
}
const campos = h => `<div class="campos">${h}</div>`;
const peSalvar = (apagar, extra = '') => `<button class="bt forte" type="submit">Salvar</button><button class="bt" type="button" data-a="fechar">Cancelar</button>${extra}${apagar ? `<button class="bt perigo dir" type="button" data-a="apagar" data-k="${apagar[0]}" data-id="${esc(apagar[1])}">Apagar</button>` : ''}`;
const opCasos = () => S.lista('casos').filter(c => faseDe(c) !== 'arquivo').map(c => [c.id, `${cliente(c)}, ${servico(c.servico)}`]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
const opContatos = () => S.lista('contatos').map(p => [p.id, p.nome + (p.cpf ? ` (${cpfFmt(p.cpf)})` : '')]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
// Erro preso ao campo: marca, explica embaixo e leva o cursor até ele.
const erroCampo = (campo, msg) => Object.assign(new Error(msg), { campo });
const comAtual = (l, id, n) => !id || l.some(x => x[0] === id) ? l : [[id, n], ...l];
const D = {};

D.contato = ({ id }) => {
  const p = S.um('contatos', id) || {}, cs = S.lista('casos').filter(c => c.clienteId === id);
  return {
    titulo: id ? p.nome : 'Novo contato',
    corpo: campos(`${F('nome', 'Nome completo', 'text', p.nome, { req: 1, w: 'i' })}${F('cpf', 'CPF', 'text', cpfFmt(p.cpf), { w: 't', at: 'inputmode="numeric"' })}${F('rg', 'RG', 'text', p.rg, { w: 't' })}${F('nit', 'NIT/PIS', 'text', p.nit, { w: 't' })}${F('nascimento', 'Nascimento', 'date', p.nascimento, { w: 't' })}${F('estadoCivil', 'Estado civil', 'select', p.estadoCivil, { w: 't', op: ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Viúvo(a)', 'Separado(a)'], vazio: 'Escolha' })}${F('nacionalidade', 'Nacionalidade', 'text', p.nacionalidade ?? 'Brasileira', { w: 't' })}${F('telefone', 'Telefone', 'tel', p.telefone, { w: 't' })}${F('email', 'E-mail', 'email', p.email, { w: 't' })}${F('profissao', 'Profissão', 'text', p.profissao, { w: 't' })}${F('mae', 'Nome da mãe', 'text', p.mae)}${F('origem', 'Como chegou', 'select', p.origem, { op: comAtual(cfg().origens.map(x => [x, x]), p.origem, p.origem), vazio: 'Escolha' })}${campoCampanha(p.campanha)}${F('tipo', 'Tipo de contato', 'select', p.tipo || 'Cliente', { op: ['Cliente', 'Representante legal', 'Testemunha', 'Parceiro', 'Outro'] })}
    <h3>Endereço</h3>${F('endereco', 'Rua', 'text', p.endereco)}${F('numero', 'Número', 'text', p.numero, { w: 't' })}${F('complemento', 'Complemento', 'text', p.complemento, { w: 't' })}${F('bairro', 'Bairro', 'text', p.bairro, { w: 't' })}${F('cidade', 'Cidade', 'text', p.cidade, { w: 't' })}${F('uf', 'UF', 'select', p.uf, { w: 't', op: UFS, vazio: 'Escolha' })}${F('cep', 'CEP', 'text', p.cep, { w: 't' })}
    <h3>Representante legal, se houver</h3>${F('repNome', 'Nome', 'text', p.repNome)}${F('repCpf', 'CPF', 'text', cpfFmt(p.repCpf))}${F('disse', 'O que a pessoa disse no primeiro contato', 'area', p.disse, { w: 'i', r: 2 })}${F('obs', 'Observações', 'area', p.obs, { w: 'i', dica: 'Não anote senhas aqui.' })}`)
      + (id ? `<section style="margin-top:24px"><h2>Casos</h2>${cs.length ? `<ul class="lista">${cs.map(c => `<li><div class="txt">${lk('caso', c.id, servico(c.servico))}<div class="nota">${esc(etapaDe(c.etapa).nome)}</div></div></li>`).join('')}</ul>` : '<p class="vazio">Nenhum caso ainda.</p>'}</section>` : ''),
    pe: peSalvar(id && ['contatos', id], id ? `<button class="bt" type="button" data-a="novocaso" data-id="${esc(id)}">Abrir caso</button><button class="bt" type="button" data-a="verperfil" data-id="${esc(id)}">Ver benefícios</button><button class="bt" type="button" data-a="zapcontato" data-id="${esc(id)}">WhatsApp</button><button class="bt" type="button" data-a="retorno" data-id="${esc(id)}">Marcar retorno</button><button class="bt" type="button" data-a="formde" data-id="${esc(id)}">Enviar formulário</button>` : ''),
    async salvar(v) {
      v.cpf = digitos(v.cpf); v.repCpf = digitos(v.repCpf); v.nome = v.nome.trim();
      if (!v.nome) throw erroCampo('nome', 'Preencha o nome.'); if (!id) conferirNome(v.nome); if (v.nascimento > hoje()) throw erroCampo('nascimento', 'A data de nascimento está no futuro.');
      if (v.cpf && !cpfOk(v.cpf)) throw erroCampo('cpf', 'Este CPF não é válido. Confira os números.');
      if (v.repCpf && !cpfOk(v.repCpf)) throw erroCampo('repCpf', 'O CPF do representante não é válido.');
      const rep = v.cpf && S.lista('contatos').find(x => x.cpf === v.cpf && x.id !== id); if (rep) throw erroCampo('cpf', `Este CPF já está cadastrado para ${rep.nome}.`);
      if (id) await S.patch('contatos', id, v); else { const n = await S.put('contatos', { ...v, criado: hoje() }); return () => trocar('caso-form', { clienteId: n.id }); }
    },
  };
};

D['caso-form'] = ({ id, clienteId, servico: sv, atd }) => {
  const c = S.um('casos', id) || { clienteId, servico: sv, responsavel: euId(), etapa: 'novo' };
  return {
    titulo: id ? 'Editar caso' : 'Novo caso',
    corpo: campos(`${F('clienteId', 'Cliente', 'select', c.clienteId, { req: id ? 1 : 0, op: opContatos(), vazio: id ? 'Escolha' : 'Cadastrar cliente novo', w: 'i' })}${id ? '' : `<div class="campo i" id="novo-cli"${c.clienteId ? ' hidden' : ''}><div class="campos">${F('novoNome', 'Nome do cliente novo')}${F('novoTel', 'WhatsApp com DDD', 'tel')}</div></div><div class="campo i"><label for="filtra-sv">Achar o pedido</label><input id="filtra-sv" type="search" data-filtra="c-servico" placeholder="Exemplo: idade rural, maternidade mei" autocomplete="off"></div>`}${F('servico', 'Pedido ao INSS', 'select', c.servico, { req: 1, op: comAtual([...[...BEN.values()].map(b => ['rep:' + b.id, b.nome]), ...cfg().servicos.filter(x => !BEN.size || !PADRAO.servicos.some(p => p.id === x.id) || x.id === 'outro' || x.id === c.servico).map(x => [x.id, x.nome])], c.servico, 'Pedido removido'), vazio: 'Escolha', w: id ? '' : 'i' })}${F('responsavel', 'Responsável', 'select', c.responsavel, { op: cfg().usuarios })}${id ? '' : F('etapa', 'Etapa inicial', 'select', c.etapa, { op: cfg().etapas.map(x => [x.id, `${FASES.find(f => f.id === x.fase)?.nome}: ${x.nome}`]), w: 'i' })}
    <h3>Procuração e contrato</h3>${F('procData', 'Procuração assinada em', 'date', c.procData)}${F('contratoData', 'Contrato assinado em', 'date', c.contratoData)}${F('honorarios', 'Valor cobrado (R$)', 'text', c.honorarios ? String(c.honorarios).replace('.', ',') : '', { at: 'inputmode="decimal"' })}${F('forma', 'Forma de pagamento', 'text', c.forma, { dica: 'Exemplo: entrada mais 5 parcelas' })}${F('fechamento', 'Data de fechamento', 'date', c.fechamento, { dica: 'Preenchida sozinha quando o caso sai de Atendimento.' })}
    <h3>No INSS</h3>${F('protocolo', 'Protocolo do requerimento', 'text', c.protocolo)}${F('nb', 'Número do benefício (NB)', 'text', c.nb)}${F('der', 'Entrada do requerimento (DER)', 'date', c.der)}${F('dib', 'Início do benefício (DIB)', 'date', c.dib)}${F('dcb', 'Fim do benefício (DCB)', 'date', c.dcb, { dica: 'Para benefício com data para acabar.' })}${F('rmi', 'Renda mensal inicial (R$)', 'text', c.rmi ? String(c.rmi).replace('.', ',') : '', { at: 'inputmode="decimal"' })}${F('resultado', 'Resultado', 'select', c.resultado, { op: ['Concedido', 'Concedido em parte', 'Indeferido'], vazio: 'Sem resultado' })}${F('resultadoData', 'Data do resultado', 'date', c.resultadoData)}${F('pasta', 'Link da pasta de documentos', 'url', c.pasta, { w: 'i', dica: 'Google Drive, OneDrive ou outro. Precisa começar com https://' })}${F('notas', 'Anotações', 'area', c.notas, { w: 'i', dica: 'Use #marcas para achar depois na busca de Casos.' })}`),
    pe: peSalvar(id && ['casos', id]),
    async salvar(v) {
      v.honorarios = numero(v.honorarios); v.rmi = numero(v.rmi);
      if (v.pasta && !urlOk(v.pasta)) throw new Error('O link da pasta precisa começar com https://');
      if (v.resultado && !v.resultadoData) v.resultadoData = hoje();
      const rb = repDe(v), docs = () => rb ? docsDoRep(rb, atd ? V.sim[rb.id] : {}) : (cfg().servicos.find(x => x.id === v.servico)?.docs || []).map(t => ({ t, ok: false, link: '' }));
      if (id) { if (v.servico !== c.servico) { const tem = c.docs || []; v.docs = [...tem, ...docs().filter(d => !tem.some(x => x.t === d.t))]; } await S.patch('casos', id, v); return; }
      const { novoNome, novoTel } = v; delete v.novoNome; delete v.novoTel; if (atd && temResposta(V.pR)) v.perfilNovo = V.pR; const resp = v.perfilNovo; delete v.perfilNovo;
      if (!v.clienteId) { if (!novoNome.trim()) throw erroCampo('novoNome', 'Escolha um cliente ou escreva o nome do novo.'); v.clienteId = (await S.put('contatos', { nome: novoNome.trim(), telefone: novoTel, tipo: 'Cliente', nacionalidade: 'Brasileira', criado: hoje(), ...(resp ? { perfil: resp, perfilEm: hoje() } : {}) })).id; }
      else if (resp) await S.patch('contatos', v.clienteId, { perfil: { ...S.um('contatos', v.clienteId)?.perfil, ...resp }, perfilEm: hoje() });
      const et = etapaDe(v.etapa); if (!v.fechamento && !['atendimento', 'arquivo'].includes(et.fase)) v.fechamento = hoje();
      const n = await S.put('casos', { ...v, criado: hoje(), desde: hoje(), hist: [{ etapa: v.etapa, d: hoje(), por: euId() }], docs: docs().map(d => ({ ...d, st: d.ok ? 'certo' : '' })), andamentos: [], arquivadoEm: et.fase === 'arquivo' ? hoje() : '' });
      if (et.fluxo) await aplicarFluxo(et.fluxo, n.id, v.responsavel);
      if (atd) novoAtendimento();
      return () => trocar('caso', { id: n.id });
    },
  };
};

D.caso = ({ id, aba = 'resumo' }) => {
  const c = S.um('casos', id); if (!c) return { titulo: 'Caso não encontrado', corpo: '<p class="vazio">Este caso foi apagado.</p>', pe: '' };
  const rb = repDe(c), p = S.um('contatos', c.clienteId) || {}, et = etapaDe(c.etapa), tf = S.lista('tarefas').filter(x => x.casoId === id).sort((a, b) => (a.status === 'feita') - (b.status === 'feita') || ordemTarefa(a, b)), ln = S.lista('lancamentos').filter(x => x.casoId === id).sort((a, b) => a.venc.localeCompare(b.venc)), dc = c.docs || [];
  const d = (r, v) => v ? `<div><dt>${r}</dt><dd>${v}</dd></div>` : '';
  const abas = { resumo: 'Resumo', mov: 'Andamentos', tarefas: `Tarefas (${tf.filter(x => x.status !== 'feita').length})`, docs: `Documentos (${dc.filter(x => x.ok).length}/${dc.length})`, fin: 'Financeiro' };
  const corpo = {
    resumo: () => `${resumoCaso(c, p, rb)}<div class="campos" style="margin-bottom:20px"><div class="campo i"><label for="mv-etapa">Etapa</label><select id="mv-etapa" data-etapa="${esc(id)}">${FASES.map(f => `<optgroup label="${f.nome}">${opts(cfg().etapas.filter(x => x.fase === f.id), c.etapa)}</optgroup>`).join('')}</select><small>Nesta etapa há ${parado(c)} ${parado(c) === 1 ? 'dia' : 'dias'}${et.limite ? `, limite de ${esc(et.limite)}` : ''}.</small></div></div>
    ${rb ? `<div style="margin-bottom:18px">${medidor(Motor.forca(rb, marcDoCaso(c), respDe(p), parAno()))}<button class="lk" type="button" data-a="bloco" data-id="${esc(rb.id)}">Ver requisitos e orientações deste benefício</button></div>` : ''}${!c.procData ? '<p style="margin-bottom:16px"><span class="tag r">Sem procuração registrada</span></p>' : ''}<dl>${d('Cliente', lk('contato', p.id || '', p.nome || 'Não encontrado'))}${d('CPF', esc(cpfFmt(p.cpf)))}${d('Telefone', p.telefone ? `<a href="tel:${esc(digitos(p.telefone))}">${esc(p.telefone)}</a>` : '')}${d('Idade', p.nascimento ? idade(p.nascimento) + ' anos' : '')}${d('Responsável', esc(usuario(c.responsavel)))}${d('Procuração', br(c.procData))}${d('Contrato', br(c.contratoData))}${d('Valor cobrado', c.honorarios ? reais(c.honorarios) : '')}${d('Forma de pagamento', esc(c.forma))}${d('Protocolo', esc(c.protocolo))}${d('NB', esc(c.nb))}${d('DER', br(c.der))}${d('DIB', br(c.dib))}${d('DCB', br(c.dcb))}${d('Renda mensal inicial', c.rmi ? reais(c.rmi) : '')}${d('Resultado', c.resultado ? `${esc(c.resultado)} em ${br(c.resultadoData)}` : '')}${d('Pasta', urlOk(c.pasta) ? `<a href="${esc(c.pasta)}" target="_blank" rel="noopener">Abrir documentos</a>` : '')}</dl>${c.notas ? `<h3>Anotações</h3><p class="pre">${esc(c.notas)}</p>` : ''}`,
    mov: () => `<button class="bt" type="button" data-a="mov" data-id="${esc(id)}">Registrar movimentação</button><ul class="lista" style="margin-top:12px">${[...(c.andamentos || []).map(a => ({ d: a.d, a })), ...(c.hist || []).map(h => ({ d: h.d, h }))].sort((x, y) => y.d.localeCompare(x.d)).map(({ d, a, h }) => a ? `<li><span class="n nota">${br(d)}</span><div class="txt"><b>${esc(MOVS[a.tipo]?.nome || a.tipo)}</b><div class="pre">${esc(a.txt)}</div><div class="nota">${esc(usuario(a.por))}</div></div><button class="lk nota" type="button" data-a="tiramov" data-k="${esc(id)}" data-id="${esc(a.id)}">Apagar</button></li>` : `<li class="nota"><span class="n">${br(d)}</span><div class="txt">Foi para ${esc(etapaDe(h.etapa).nome)}</div></li>`).join('')}</ul>`,
    tarefas: () => `<div class="linha"><button class="bt" type="button" data-a="tarefacaso" data-id="${esc(id)}">Nova tarefa</button><button class="bt" type="button" data-a="fluxo" data-id="${esc(id)}">Aplicar fluxo</button></div><div style="margin-top:8px">${listaTarefas(tf, 'Nenhuma tarefa neste caso.')}</div>`,
    docs: () => `<div class="linha" style="margin-bottom:14px"><button class="bt" type="button" data-a="pedirdocs" data-id="${esc(id)}">Pedir documentos ao cliente</button></div>${rb ? docsRep(rb, marcDoCaso(c), respDe(p), 'caso:' + id, Object.fromEntries(dc.map((x, i) => [x.rid, { ...x, i }]).filter(x => x[0]))) + '<h3 style="margin:24px 0 8px">Outros documentos</h3>' : ''}<p class="nota">Marque só o que já conferiu e está certo. Em Editar, cole o endereço do arquivo na sua nuvem.</p><ul class="lista">${dc.map((x, i) => rb && rb.documentos.some(z => z.id === x.rid) ? '' : `<li><input type="checkbox" id="doc-${i}" data-doc="${i}" data-id="${esc(id)}"${x.ok ? ' checked' : ''}><div class="txt"><label for="doc-${i}">${esc(x.t)}</label><div>${selSit(id, i, x)}</div>${urlOk(x.link) ? `<div><a href="${esc(x.link)}" target="_blank" rel="noopener">Abrir arquivo</a></div>` : ''}</div><button class="bt peq" type="button" data-a="doc" data-k="${esc(id)}" data-id="${i}">Editar</button></li>`).join('')}</ul><button class="bt" type="button" data-a="doc" data-k="${esc(id)}" data-id="">Adicionar documento</button>
    <section style="margin-top:28px"><h2>Gerar com meus modelos</h2>${S.lista('modelos').length ? `<ul class="lista">${S.lista('modelos').map(m => `<li><div class="txt"><b>${esc(m.nome)}</b><div class="nota">${esc(m.categoria)}</div></div><button class="bt peq" type="button" data-a="gerarcaso" data-k="${esc(id)}" data-id="${esc(m.id)}">Gerar</button></li>`).join('')}</ul>` : '<p class="vazio">Você ainda não tem modelos. Adicione no menu Modelos.</p>'}</section>`,
    fin: () => { const r = ln.filter(x => x.tipo === 'receita'); return `<div class="nums">${num(reais(soma(r.filter(x => x.pago), x => x.valor)), 'recebido')}${num(reais(soma(r.filter(x => !x.pago), x => x.valor)), 'a receber')}${num(reais(soma(ln.filter(x => x.tipo === 'despesa'), x => x.valor)), 'despesas')}</div><div class="linha"><button class="bt" type="button" data-a="lanccaso" data-k="receita" data-id="${esc(id)}">Cobrar cliente</button><button class="bt" type="button" data-a="lanccaso" data-k="despesa" data-id="${esc(id)}">Lançar despesa</button></div>${tabela(['Vence', 'Descrição', 'Situação', '>Valor'], ln.map(x => [br(x.venc), lk('lanc', x.id, x.desc), x.pago ? `<span class="tag g">Pago ${br(x.pago)}</span>` : `<button class="bt peq" type="button" data-a="quitar" data-id="${esc(x.id)}">${x.tipo === 'receita' ? 'Recebi' : 'Paguei'}</button>`, (x.tipo === 'despesa' ? '−' : '') + reais(x.valor)]), 'Nenhum lançamento neste caso.')}`; },
  };
  return { titulo: `${esc(cliente(c))}`, sub: `${servico(c.servico)} · ${et.nome}`, vivo: true, abas: Object.entries(abas).map(([k, n]) => `<button type="button" data-a="aba" data-id="${k}" aria-pressed="${k === aba}">${n}</button>`).join(''), corpo: corpo[aba](), pe: `<button class="bt forte" type="button" data-a="mov" data-id="${esc(id)}">Registrar movimentação</button><button class="bt" type="button" data-a="zap" data-id="${esc(id)}">WhatsApp</button><button class="bt" type="button" data-a="editacaso" data-id="${esc(id)}">Editar dados</button>` };
};

D.mover = ({ id }) => { const c = S.um('casos', id) || {}; return { titulo: `Mover ${cliente(c)}`, corpo: campos(F('etapa', 'Nova etapa', 'select', c.etapa, { w: 'i', op: cfg().etapas.map(x => [x.id, `${FASES.find(f => f.id === x.fase)?.nome}: ${x.nome}`]) })), pe: peSalvar(), salvar: v => mover(id, v.etapa) }; };

const decisao = t => ['concedido', 'parcial', 'indeferido', 'recurso_sim', 'recurso_nao', 'arquivado'].includes(t);
D.mov = ({ id, tipo }) => {
  const c = S.um('casos', id) || {}, sg = sugere(c); tipo ||= sg[0]; const m = MOVS[tipo], sobra = decisao(tipo) ? pendentes().filter(x => x.casoId === id && ['pericia', 'acompanhar', 'exigencia'].includes(x.tipo)) : [], f = m.prazo ? maisDias(hoje(), m.prazo) : '';
  return {
    titulo: 'Registrar movimentação',
    corpo: `<div class="chips" role="group" aria-label="O mais provável agora">${sg.map(k => `<button type="button" id="mt-${k}" data-a="movtipo" data-id="${k}" aria-pressed="${k === tipo}">${MOVS[k].nome}</button>`).join('')}</div>${tipo === 'protocolo' && id ? confere(c) : ''}` + campos(`${F('casoId', 'Caso', 'select', id, { req: 1, op: comAtual(opCasos(), id, id && cliente(c)), vazio: 'Escolha', w: 'i' })}${F('tipo', 'O que aconteceu', 'select', tipo, { w: 'i', op: Object.entries(MOVS).filter(([, x]) => !x.oculto).map(([k, x]) => [k, x.nome]), at: 'data-refaz="mov"' })}${F('d', m.fatal ? 'Data da ciência' : 'Data', 'date', hoje(), { req: 1, at: m.prazo ? `data-prazo="${m.prazo}"` : '' })}${tipo === 'protocolo' ? F('protocolo', 'Número do protocolo', 'text', c.protocolo) + F('der', 'DER', 'date', c.der || hoje()) : ''}${['concedido', 'parcial', 'recurso_sim'].includes(tipo) ? F('nb', 'Número do benefício', 'text', c.nb) + F('rmi', 'Renda mensal inicial (R$)', 'text', c.rmi ? String(c.rmi).replace('.', ',') : '') + F('dcb', 'Acaba em, se tiver data', 'date', c.dcb) : ''}${F('txt', 'Detalhes', 'area', '', { w: 'i', dica: tipo === 'exigencia' ? 'Um item por linha. Cada linha vira um item para marcar quando estiver pronto.' : '' })}
    ${sobra.length ? F('encerra', `Encerrar ${sobra.length === 1 ? 'a tarefa que perdeu' : `${sobra.length} tarefas que perderam`} o sentido: ${esc(sobra.map(x => x.titulo).join(', '))}`, 'check', true, { w: 'i' }) : ''}${m.etapa ? F('move', `Mover para ${esc(etapaDe(m.etapa).nome)}`, 'check', true, { w: 'i' }) : ''}${m.tipo ? `${F('cria', `Criar tarefa: ${esc(cfg().tipos.find(x => x.id === m.tipo)?.nome || m.nome)}`, 'check', !m.opcional, { w: 'i' })}${m.evento ? F('quando', 'Data da perícia ou avaliação', 'date', '') + F('hora', 'Hora', 'time', '') + F('local', 'Local', 'text', '', { w: 'i' }) : F('quando', m.fatal ? 'Prazo fatal' : 'Fazer até', 'date', f, { dica: m.fatal ? '30 dias corridos da ciência, como sugestão. Confira na carta ou no despacho e corrija se preciso.' : '' })}${F('resp', 'Responsável', 'select', c.responsavel || euId(), { op: cfg().usuarios })}` : ''}`),
    pe: peSalvar(),
    async salvar(v) {
      const k = S.um('casos', v.casoId), o = {}; if (!k) throw erroCampo('casoId', 'Escolha o caso.');
      if (v.cria && !v.quando) throw erroCampo('quando', m.evento ? 'Informe a data da perícia ou avaliação.' : 'Informe a data da tarefa.');
      const antes = JSON.parse(JSON.stringify(k)), tAntes = new Map(S.lista('tarefas').filter(x => x.casoId === k.id).map(x => [x.id, JSON.parse(JSON.stringify(x))])), novas = [], fechou = [], fez = [];
      if (v.protocolo) o.protocolo = v.protocolo; if (v.der) o.der = v.der; if (v.nb) o.nb = v.nb; if (v.rmi) o.rmi = numero(v.rmi); if (v.dcb) o.dcb = v.dcb;
      if (m.resultado) { o.resultado = m.resultado; o.resultadoData = v.d; }
      const txt = [v.txt, m.evento && v.quando ? `Marcada para ${br(v.quando)}${v.hora ? ' às ' + v.hora : ''}${v.local ? ', ' + v.local : ''}` : ''].filter(Boolean).join('\n');
      if (tipo !== 'obs') o.consultado = hoje();
      if (tipo === 'exigencia') o.exig = { ciencia: v.d, ...Rotina.datasExigencia(v.d), limite: v.quando || maisDias(v.d, 30), itens: v.txt.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, quem: 'cliente', ok: false })), enviada: '' };
      if (tipo === 'cumprida' && k.exig) o.exig = { ...k.exig, enviada: v.d };
      if (m.evento && v.quando && v.cria) o.pericia = { d: v.quando, h: v.hora, local: v.local, situacao: '' };
      if (tipo === 'pericia_feita' && k.pericia) o.pericia = { ...k.pericia, situacao: 'foi' };
      if (tipo === 'pericia_falta' && !v.cria && k.pericia) o.pericia = { ...k.pericia, situacao: 'faltou' };
      if (Object.keys(o).length) await S.patch('casos', k.id, o);
      await andar(k.id, tipo, txt, v.d);
      const velhas = new Set();
      if (v.cria) { const tp = cfg().tipos.find(x => x.id === m.tipo) || { nome: m.nome, pontos: 10 }; const nt = await S.put('tarefas', { titulo: tp.nome, tipo: m.tipo, pontos: tp.pontos, casoId: k.id, contatoId: k.clienteId, resp: v.resp, por: euId(), data: m.fatal ? (maisDias(v.quando, -5) < hoje() ? (v.quando < hoje() ? v.quando : hoje()) : maisDias(v.quando, -5)) : v.quando, hora: v.hora || '', fatal: m.fatal ? v.quando : '', desc: txt, status: 'afazer', urgente: false, importante: !!m.fatal, criado: hoje(), coment: [] }); velhas.add(nt.id); novas.push(nt.id); fez.push(`Tarefa criada: ${nt.titulo}${nt.data ? ', para ' + br(nt.data) : ''}`); }
      const fecha = { protocolo: ['protocolar'], cumprida: ['exigencia'], recurso: ['recurso'], recurso_sim: ['recurso'], pericia_feita: ['pericia'], pericia_falta: ['pericia'], pericia: ['pericia'] }[tipo] || (v.encerra ? ['pericia', 'acompanhar', 'exigencia'] : []);
      for (const x of pendentes().filter(x => x.casoId === k.id && fecha.includes(x.tipo) && !velhas.has(x.id))) { await S.patch('tarefas', x.id, { status: 'feita', feitaEm: agora() }); fechou.push(x.id); fez.push(`Tarefa encerrada: ${x.titulo}`); }
      if (v.move) { const r = await moverCaso(k.id, m.etapa); if (r) fez.unshift(`Etapa: ${etapaDe(m.etapa).nome}`); r?.criadas.forEach(x => { novas.push(x.id); fez.push(`Tarefa criada: ${x.titulo}`); }); }
      const desfaz = async () => { await S.put('casos', antes); for (const x of novas) await S.del('tarefas', x); for (const x of fechou) await S.put('tarefas', tAntes.get(x)); };
      if (tipo === 'obs') return () => { fechar(); toast('Anotado.', desfaz); };
      ultimoMov = desfaz; return () => trocar('feito', { id: k.id, tipo, fez: fez.length ? fez : ['Andamento anotado no caso'] });
    },
  };
};

D.tarefa = ({ id, casoId, data }) => {
  const x = S.um('tarefas', id) || { casoId, data, resp: S.um('casos', casoId)?.responsavel || euId(), tipo: 'outro', titulo: '', pontos: 10, status: 'afazer' }, c = S.um('casos', x.casoId);
  return {
    titulo: id ? 'Tarefa' : 'Nova tarefa',
    corpo: campos(`${F('tipo', 'Tipo', 'select', x.tipo, { op: comAtual(cfg().tipos.map(z => [z.id, z.nome]), x.tipo, 'Tipo removido'), at: 'data-tipo="1"' })}${F('pontos', 'Pontos', 'number', x.pontos, { at: 'min="0" step="1"' })}${F('titulo', 'O que fazer', 'text', x.titulo, { w: 'i', dica: 'Em branco, usa o nome do tipo.' })}${F('casoId', 'Caso', 'select', x.casoId, { op: comAtual(opCasos(), x.casoId, c ? cliente(c) : 'Caso apagado'), vazio: 'Sem caso', w: 'i' })}${F('resp', 'Responsável', 'select', x.resp, { op: cfg().usuarios })}${F('status', 'Situação', 'select', x.status, { op: [['afazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feita', 'Feita']] })}${F('data', 'Data', 'date', x.data, { w: 't' })}${F('hora', 'Hora', 'time', x.hora, { w: 't' })}${F('fatal', 'Prazo fatal', 'date', x.fatal, { w: 't' })}${F('importante', 'Importante', 'check', x.importante)}${F('urgente', 'Urgente', 'check', x.urgente)}${F('desc', 'Descrição', 'area', x.desc, { w: 'i' })}${F('novoComent', 'Comentário', 'area', '', { w: 'i', r: 2 })}`)
      + ((x.coment || []).length ? `<ul class="lista" style="margin-top:14px">${[...x.coment].reverse().map(k => `<li><div class="txt"><b>${esc(usuario(k.por))}</b> <span class="nota">${br(k.d)} ${esc(k.d.slice(11))}</span><div class="pre">${esc(k.txt)}</div></div></li>`).join('')}</ul>` : '')
      + (id ? `<p class="nota" style="margin-top:14px">Criada por ${esc(usuario(x.por))} em ${br(x.criado)}${x.fluxo ? `, pelo fluxo ${esc(x.fluxo)}` : ''}${x.feitaEm ? `. Feita em ${br(x.feitaEm)}` : ''}.</p>` : ''),
    pe: peSalvar(id && ['tarefas', id], c ? `<button class="bt" type="button" data-a="caso" data-id="${esc(c.id)}">Ver caso</button>` : ''),
    async salvar(v) {
      const cm = v.novoComent.trim(); delete v.novoComent; v.pontos = Math.max(0, Math.round(Number(v.pontos) || 0));
      v.titulo = v.titulo.trim() || cfg().tipos.find(z => z.id === v.tipo)?.nome || 'Tarefa'; v.contatoId = S.um('casos', v.casoId)?.clienteId || '';
      if (cm) v.coment = [...(S.um('tarefas', id)?.coment || []), { d: agora(), por: euId(), txt: cm }];
      v.feitaEm = v.status === 'feita' ? (x.feitaEm || agora()) : '';
      if (id) await S.patch('tarefas', id, v); else await S.put('tarefas', { coment: [], ...v, por: euId(), criado: hoje() });
    },
  };
};

D.fluxo = ({ id }) => ({ titulo: 'Aplicar fluxo', corpo: campos(`${F('fluxo', 'Fluxo', 'select', '', { req: 1, op: cfg().fluxos, vazio: 'Escolha', w: 'i' })}${F('resp', 'Responsável, quando o fluxo não define', 'select', S.um('casos', id)?.responsavel, { op: cfg().usuarios, w: 'i' })}`), pe: peSalvar(), async salvar(v) { const l = await aplicarFluxo(v.fluxo, id, v.resp); toast(`${l.length} tarefas criadas.`); } });

D.doc = ({ caso, i }) => { const l = S.um('casos', caso)?.docs || [], x = l[i] || {}, novo = i === ''; return { titulo: novo ? 'Adicionar documento' : 'Documento', corpo: campos(`${F('t', 'Nome', 'text', x.t, { req: 1, w: 'i' })}${F('link', 'Link do arquivo', 'url', x.link, { w: 'i', dica: 'Precisa começar com https://' })}${F('ok', 'Já recebi', 'check', x.ok, { w: 'i' })}`), pe: peSalvar(null, novo ? '' : `<button class="bt perigo dir" type="button" data-a="tiradoc" data-k="${esc(caso)}" data-id="${i}">Apagar</button>`), async salvar(v) { if (v.link && !urlOk(v.link)) throw new Error('O link precisa começar com https://'); const n = [...(S.um('casos', caso)?.docs || [])]; if (novo) n.push(v); else n[i] = { ...n[i], ...v, st: v.ok ? 'certo' : Rotina.sitDoc(n[i]) === 'certo' ? '' : n[i].st || '' }; await S.patch('casos', caso, { docs: n }); } }; };

D.lanc = ({ id, tipo, casoId }) => {
  const x = S.um('lancamentos', id) || { tipo, casoId, venc: hoje(), desc: casoId && tipo === 'receita' ? 'Honorários' : '', valor: casoId && tipo === 'receita' && !S.lista('lancamentos').some(l => l.casoId === casoId && l.tipo === 'receita') ? S.um('casos', casoId)?.honorarios : '' }, rec = x.tipo === 'receita';
  return {
    titulo: `${id ? '' : 'Nova '}${rec ? 'receita' : 'despesa'}`.replace(/^./, m => m.toUpperCase()),
    corpo: campos(`${F('desc', 'Descrição', 'text', x.desc, { req: 1, w: 'i' })}${F('valor', id ? 'Valor (R$)' : 'Valor total (R$)', 'text', x.valor ? String(x.valor).replace('.', ',') : '', { req: 1, at: 'inputmode="decimal"' })}${F('venc', id ? 'Vencimento' : 'Primeiro vencimento', 'date', x.venc, { req: 1 })}${id ? F('pago', rec ? 'Recebido em' : 'Pago em', 'date', x.pago, { dica: 'Em branco: em aberto.' }) + (rec ? F('prometido', 'Combinou pagar em', 'date', x.prometido, { dica: 'Até lá, não aparece para cobrar.' }) : '') : F('modo', 'Forma', 'select', 'vista', { op: [['vista', 'À vista'], ['parcela', 'Dividir o total em parcelas'], ['repete', 'Repetir o valor todo mês']] }) + F('vezes', 'Parcelas ou meses', 'number', 2, { at: 'min="2" max="60"', dica: 'Só para parcelado ou mensal.' }) + F('ja', rec ? 'Já recebi a primeira' : 'Já paguei a primeira', 'check', false)}${F('categoria', 'Categoria', 'select', x.categoria || (casoId && rec ? 'Honorários' : ''), { op: comAtual(cfg().categorias[x.tipo].map(z => [z, z]), x.categoria, x.categoria), vazio: 'Escolha' })}${F('casoId', 'Caso', 'select', x.casoId, { op: comAtual(opCasos(), x.casoId, x.casoId && cliente(S.um('casos', x.casoId))), vazio: 'Sem caso' })}${F('obs', 'Observações', 'area', x.obs, { w: 'i' })}`),
    pe: peSalvar(id && ['lancamentos', id]),
    async salvar(v) {
      v.valor = numero(v.valor); if (v.valor <= 0) throw new Error('Informe um valor maior que zero.');
      if (id) return void await S.patch('lancamentos', id, v);
      const { modo, vezes, ja, ...r } = v, n = modo === 'vista' ? 1 : Math.max(2, Math.min(60, Math.round(Number(vezes)) || 2)), cent = Math.round(v.valor * 100), grupo = uid();
      if (modo === 'parcela' && cent < n) throw new Error('O valor é pequeno demais para tantas parcelas.');
      for (let i = 0; i < n; i++) await S.put('lancamentos', { ...r, tipo: x.tipo, grupo, desc: n > 1 ? `${v.desc} (${i + 1}/${n})` : v.desc, valor: modo === 'parcela' ? (Math.floor(cent / n) + (i < cent % n ? 1 : 0)) / 100 : v.valor, venc: mesmoDia(v.venc, i), pago: ja && i === 0 ? hoje() : '', criado: hoje() });
    },
  };
};

D.modelo = ({ id, nome, html }) => {
  const x = S.um('modelos', id) || { nome, html };
  return {
    titulo: id ? 'Editar modelo' : 'Novo modelo', editor: true,
    corpo: campos(`${F('nome', 'Nome do modelo', 'text', x.nome, { req: 1 })}${F('categoria', 'Categoria', 'select', x.categoria, { op: cfg().categoriasModelo, vazio: 'Escolha' })}`) + `<div class="ferr" style="margin-top:16px"><button class="bt peq" type="button" data-cmd="bold" aria-label="Negrito"><b>N</b></button><button class="bt peq" type="button" data-cmd="italic" aria-label="Itálico"><i>I</i></button><button class="bt peq" type="button" data-cmd="underline" aria-label="Sublinhado"><u>S</u></button><button class="bt peq" type="button" data-cmd="formatBlock:H2">Título</button><button class="bt peq" type="button" data-cmd="formatBlock:P">Texto</button><button class="bt peq" type="button" data-cmd="al:left">Esquerda</button><button class="bt peq" type="button" data-cmd="al:center">Centro</button><button class="bt peq" type="button" data-cmd="al:justify">Justificar</button><button class="bt peq" type="button" data-cmd="insertUnorderedList">Lista</button></div>
    <div class="campo i" style="margin-bottom:10px"><label for="ins-campo">Inserir campo automático</label><select id="ins-campo"><option value="">Escolha e ele entra onde está o cursor</option>${Object.entries(CAMPOS).map(([g, o]) => `<optgroup label="${g}">${Object.entries(o).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</optgroup>`).join('')}</select></div>
    <div class="folha" id="editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texto do modelo">${limpar(x.html) || '<p><br></p>'}</div>`,
    pe: peSalvar(id && ['modelos', id]),
    async salvar(v) { const h = limpar($('#editor').innerHTML); if (!h.replace(/<[^>]+>|&nbsp;/g, '').trim()) throw new Error('Escreva o texto do modelo.'); if (h.length > 200000) throw new Error('O modelo ficou grande demais. Reduza o texto.'); const o = { ...v, html: h, mudado: hoje() }; if (id) await S.patch('modelos', id, o); else await S.put('modelos', o); },
  };
};

D.gerar = ({ id, caso }) => {
  const m = S.um('modelos', id) || {}, c = S.um('casos', caso), r = c ? preencher(m.html, valores(c)) : null;
  return {
    titulo: m.nome || 'Gerar documento', editor: !!c,
    corpo: campos(F('caso', 'Caso', 'select', caso, { op: comAtual(opCasos(), caso, c && cliente(c)), vazio: 'Escolha', w: 'i', at: 'data-refaz="gerar"' })) + (r ? `${r.faltam.length ? `<p style="margin:14px 0"><span class="tag y">Falta no cadastro</span> ${r.faltam.map(k => esc(rotulo(k))).join(', ')}</p>` : ''}<p class="nota" style="margin:14px 0 8px">Você pode ajustar o texto antes de baixar. O modelo original não muda.</p><div class="folha" id="editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Documento">${r.html}</div>` : ''),
    pe: r ? `<button class="bt forte" type="button" data-a="docx" data-id="${esc(id)}" data-k="${esc(caso)}">Baixar em Word</button><button class="bt" type="button" data-a="copiar">Copiar texto</button>${S.modo === 'local' ? '<button class="bt" type="button" data-a="imprimir">Imprimir ou PDF</button>' : ''}<button class="bt dir" type="button" data-a="fechar">Fechar</button>` : '<button class="bt" type="button" data-a="fechar">Fechar</button>',
  };
};

D.empresa = () => { const c = cfg(), m = c.empresa; return { titulo: 'Empresa e metas', corpo: campos(`${F('nome', 'Nome', 'text', m.nome, { w: 'i' })}${F('cnpj', 'CNPJ', 'text', m.cnpj)}${F('telefone', 'Meu WhatsApp, com DDD', 'tel', m.telefone, { dica: 'As respostas dos formulários chegam neste número.' })}${F('endereco', 'Endereço', 'text', m.endereco, { w: 'i' })}${F('cidade', 'Cidade', 'text', m.cidade)}${F('uf', 'UF', 'select', m.uf, { op: UFS, vazio: 'Escolha' })}${F('email', 'E-mail', 'email', m.email, { w: 'i' })}${F('linkForm', 'Link da página de formulários', 'url', m.linkForm, { w: 'i', dica: 'Deixe em branco para usar o que já vem pronto.' })}${F('metaFechamentos', 'Meta de fechamentos no mês', 'number', c.metaFechamentos, { at: 'min="0"' })}${F('metaPontos', 'Meta de pontos por pessoa', 'number', c.metaPontos, { at: 'min="0"' })}`), pe: peSalvar(), async salvar({ metaFechamentos, metaPontos, ...r }) { await S.cfgPatch({ empresa: r, metaFechamentos: +metaFechamentos || 0, metaPontos: +metaPontos || 0 }); } }; };
D.listas = () => { const c = cfg(), a = (k, r, l) => F(k, r, 'area', l.join('\n'), { r: 7 }); return { titulo: 'Origens e categorias', corpo: campos(a('origens', 'Origens dos clientes', c.origens) + a('receita', 'Categorias de receita', c.categorias.receita) + a('despesa', 'Categorias de despesa', c.categorias.despesa) + a('modelo', 'Categorias de modelo', c.categoriasModelo)), pe: peSalvar(), async salvar(v) { const l = s => [...new Set(s.split('\n').map(x => x.trim()).filter(Boolean))]; await S.cfgPatch({ origens: l(v.origens), categorias: { receita: l(v.receita), despesa: l(v.despesa) }, categoriasModelo: l(v.modelo) }); } }; };

const emUso = { usuarios: id => S.lista('casos').some(c => c.responsavel === id) || pendentes().some(x => x.resp === id), etapas: id => S.lista('casos').some(c => c.etapa === id), servicos: id => S.lista('casos').some(c => c.servico === id), tipos: id => cfg().fluxos.some(f => f.passos.some(p => p.tipo === id)), fluxos: id => cfg().etapas.some(x => x.fluxo === id) };
D.cfg = ({ k, id }) => {
  const c = cfg(), x = c[k].find(z => z.id === id) || {}, nomes = { usuarios: 'Pessoa da equipe', etapas: 'Etapa', servicos: 'Tipo de pedido', tipos: 'Tipo de tarefa', fluxos: 'Fluxo' };
  const corpo = {
    usuarios: () => F('nome', 'Nome', 'text', x.nome, { req: 1 }) + F('cargo', 'Cargo', 'text', x.cargo) + F('cpf', 'CPF', 'text', x.cpf) + F('email', 'E-mail', 'email', x.email),
    etapas: () => F('nome', 'Nome', 'text', x.nome, { req: 1 }) + F('fase', 'Fase', 'select', x.fase, { op: FASES }) + F('limite', 'Avisar que parou após (dias)', 'number', x.limite || 0, { at: 'min="0"', dica: '0 não avisa.' }) + F('fluxo', 'Ao entrar, iniciar o fluxo', 'select', x.fluxo, { op: c.fluxos, vazio: 'Nenhum' }),
    servicos: () => F('nome', 'Nome', 'text', x.nome, { req: 1, w: 'i' }) + F('docs', 'Documentos, um por linha', 'area', (x.docs || ['Documento com foto e CPF', 'Comprovante de residência', 'Procuração assinada']).join('\n'), { w: 'i', r: 10 }),
    tipos: () => F('nome', 'Nome', 'text', x.nome, { req: 1, w: 'i' }) + F('pontos', 'Pontos', 'number', x.pontos ?? 10, { at: 'min="0"' }) + `<h3>Calcular pontos</h3>${F('calcMin', 'Minutos para fazer', 'number', '', { at: 'data-calc="1" min="0"' })}${F('calcDif', 'Dificuldade', 'select', '1', { op: [['0.5', 'Simples'], ['1', 'Média'], ['2.5', 'Complexa']], at: 'data-calc="1"' })}`,
    fluxos: () => F('nome', 'Nome', 'text', x.nome, { req: 1, w: 'i' }) + '<h3>Tarefas, na ordem</h3>' + Array.from({ length: 10 }, (_, i) => { const p = (x.passos || [])[i] || {}; return F('p' + i, `Tarefa ${i + 1}`, 'select', p.tipo, { op: c.tipos, vazio: 'Nenhuma', w: 't' }) + F('r' + i, 'Responsável', 'select', p.resp, { op: c.usuarios, vazio: 'O do caso', w: 't' }) + F('d' + i, 'Dias úteis', 'number', p.dias ?? '', { w: 't', at: 'min="0" max="365"' }); }).join(''),
  };
  return {
    titulo: nomes[k], corpo: campos(corpo[k]()), pe: peSalvar(id && ['cfg-' + k, id]),
    async salvar(v) {
      if (k === 'fluxos') v = { nome: v.nome, passos: Array.from({ length: 10 }, (_, i) => ({ tipo: v['p' + i], resp: v['r' + i], dias: v['d' + i] === '' ? '' : +v['d' + i] })).filter(p => p.tipo) };
      if (k === 'fluxos' && !v.passos.length) throw new Error('Escolha pelo menos uma tarefa.');
      if (k === 'servicos') v.docs = v.docs.split('\n').map(s => s.trim()).filter(Boolean); if (k === 'tipos') { delete v.calcMin; delete v.calcDif; v.pontos = Math.max(0, Math.round(+v.pontos || 0)); } if (k === 'etapas') v.limite = Math.max(0, +v.limite || 0);
      const l = cfg()[k]; await S.cfgPatch({ [k]: id ? l.map(z => z.id === id ? { ...z, ...v } : z) : [...l, { id: uid(), ...v }] });
    },
  };
};
D.adicionar = () => ({ titulo: 'Adicionar', corpo: `<ul class="lista">${[['rapido', 'Contato rápido'], ['contato', 'Contato completo'], ['caso', 'Caso'], ['tarefa', 'Tarefa ou compromisso'], ['mov', 'Movimentação do INSS'], ['receita', 'Receita'], ['despesa', 'Despesa'], ['modelo', 'Modelo de documento']].map(([k, n]) => `<li><button class="bt" style="width:100%" type="button" data-a="troca" data-id="${k}">${n}</button></li>`).join('')}</ul>`, pe: '' });
