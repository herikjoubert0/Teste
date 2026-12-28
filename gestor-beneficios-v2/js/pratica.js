// Prática do dia: Meu dia, mensagens, ronda, exigência, contato rápido e próximo passo.
const textoMsg = id => cfg().mensagens?.[id] || Rotina.MSGS.find(m => m.id === id)?.texto || '';
const btA = (a, id, k, txt, cls = '') => `<button class="bt ${cls}" type="button" data-a="${a}" data-id="${esc(id)}"${k ? ` data-k="${esc(k)}"` : ''}>${esc(txt)}</button>`;
const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// ---------- Meu dia
function filaHoje() { return Rotina.fila({ hoje: hoje(), eu: euId(), casos: S.lista('casos'), contatos: S.lista('contatos'), tarefas: S.lista('tarefas'), lancamentos: S.lista('lancamentos'), fase: faseDe, limite: limiteDe }); }
function itemDia(o) {
  const [a, id, rot, k] = o.acao, quem = o.casoId ? lk('caso', o.casoId, o.nome || 'Caso') : o.contatoId ? lk('contato', o.contatoId, o.nome) : o.tarefa ? lk('tarefa', o.tarefa, o.nome || 'Tarefa') : o.chave === 'ronda' ? `<b>${esc(o.nome)}</b>` : lk('lanc', o.id, o.nome || 'Lançamento');
  return `<li class="${o.alerta ? 'alerta' : ''}">${o.tarefa ? `<button class="tick" data-a="concluir" data-id="${esc(o.tarefa)}" aria-label="Concluir ${esc(o.txt)}">✓</button>` : ''}<div class="txt">${quem}<div class="motivo">${o.valor ? `<span class="n">${reais(o.valor)}</span>, ` : ''}${esc(o.txt)}${o.mais ? ` <span class="nota">(e mais ${o.mais})</span>` : ''}</div></div><div class="acoes">${o.zap ? btA(o.zap[0], o.zap[1], `${o.zap[2]}|${o.zap[3]}`, 'Lembrar', 'peq') : ''}${btA(a, id, k, rot, 'peq forte')}${o.fixo || !o.col ? '' : `<button class="bt peq leve" type="button" data-a="adiar" data-id="${esc(o.col + '/' + o.id)}" data-k="${esc(o.chave)}" aria-label="Deixar para amanhã: ${esc(o.nome)}">Amanhã</button>`}</div></li>`;
}
function meuDia(eu, casos, m) {
  const g = filaHoje(), tot = soma(g, x => x.itens.length), urg = g.find(x => x.id === 'vence')?.itens.length || 0, h = hoje();
  const pro = pendentes().filter(x => x.resp === eu && limiteDe(x) > h && limiteDe(x) <= maisDias(h, 7)).sort(ordemTarefa), par = casos.filter(estagnado).sort((a, b) => parado(b) - parado(a)).slice(0, 5);
  const ani = S.lista('contatos').filter(p => p.nascimento && Array.from({ length: 7 }, (_, i) => maisDias(h, i).slice(5)).includes(p.nascimento.slice(5)));
  return `<div class="cab"><h1>Meu dia</h1>${btA('novo', 'tarefa', '', 'Nova tarefa')}${btA('novo', 'rapido', '', 'Contato rápido')}</div>
  <p class="dia-frase">${tot ? `${urg ? `<b>${pl(urg, 'coisa não pode passar.', 'coisas não podem passar.')}</b> ` : ''}${pl(tot, 'item na fila de hoje', 'itens na fila de hoje')}` : 'Nada pendente para hoje.'}</p>
  <div class="duas painel"><div>${g.map(x => { const n = V['dia' + x.id] ? 999 : 6; return `<section class="grupo-dia"><h2>${x.nome} <span>${x.itens[0].soma || x.itens.length}</span></h2><ul class="fila">${x.itens.slice(0, n).map(itemDia).join('')}</ul>${x.itens.length > n ? btA('diamais', x.id, '', `Ver os outros ${x.itens.length - n}`, 'leve') : ''}</section>`; }).join('') || '<p class="vazio">Quando algo precisar de você, aparece aqui sozinho: prazo, perícia, documento que faltou, cliente sem notícia e parcela vencida.</p>'}</div>
  <div class="solta"><section><h2>Próximos 7 dias</h2>${listaTarefas(pro.slice(0, 6), 'Nada marcado.')}</section>${par.length ? `<section><h2>Casos parados</h2><ul class="lista">${par.map(c => `<li><div class="txt">${lk('caso', c.id, cliente(c))}<div class="nota">${esc(etapaDe(c.etapa).nome)} há ${parado(c)} dias</div></div></li>`).join('')}</ul></section>` : ''}${ani.length ? `<section><h2>Aniversários da semana</h2><ul class="lista">${ani.map(p => `<li><div class="txt">${lk('contato', p.id, p.nome)}<div class="nota">${br(p.nascimento).slice(0, 5)}</div></div></li>`).join('')}</ul></section>` : ''}</div></div>`;
}

// ---------- Peças da ficha e do quadro
function cartaoCaso(c) {
  const p = estagnado(c), d = parado(c), v = c.honorarios ? reais(c.honorarios).replace(/,00$/, '') : '';
  return `<article class="cartao${p ? ' parado' : ''}" draggable="true" data-caso="${esc(c.id)}">${lk('caso', c.id, cliente(c))}<div>${esc(servico(c.servico))}</div>${c.protocolo ? `<div class="nota">${esc(c.protocolo)}</div>` : ''}${cfg().usuarios.length > 1 ? `<div class="nota">${esc(usuario(c.responsavel))}</div>` : ''}<div class="pe"><span class="tempo">${d ? `${p ? 'Parado há ' : 'Há '}${pl(d, 'dia', 'dias')}` : 'Desde hoje'}</span><span class="n">${v}</span><button class="mover" data-a="mover" data-id="${esc(c.id)}" aria-label="Mover ${esc(cliente(c))} para outra etapa">${svg('<path d="M5 12h13M13 7l5 5-5 5"/>')}</button></div></article>`;
}
function resumoCaso(c, p, rb) {
  const fs = FASES.filter(f => f.id !== 'arquivo'), i = fs.findIndex(f => f.id === faseDe(c)), ex = c.exig, pe = c.pericia, n = ex && entre(hoje(), ex.limite);
  return `${i >= 0 ? `<div class="fase-atual"><div class="trilho" aria-hidden="true">${fs.map((_, j) => `<i class="${j < i ? 'antes' : j === i ? 'aqui' : ''}"></i>`).join('')}</div><div class="nota">Fase ${i + 1} de ${fs.length}: <b>${fs[i].nome}</b></div></div>` : ''}
  ${ex && !ex.enviada ? `<div class="ficha urg"><h3>O INSS pediu mais coisas. ${n < 0 ? 'O prazo venceu' : n === 0 ? 'O prazo é hoje' : `${pl(n, 'dia', 'dias')} para o prazo final`}</h3><div class="datas"><div><span>Cliente entrega até</span><b>${br(Rotina.entrega(ex, hoje())).slice(0, 5)}</b></div><div><span>Eu envio até</span><b>${br(ex.envio).slice(0, 5)}</b></div><div><span>Prazo final</span><b>${br(ex.limite).slice(0, 5)}</b></div></div>${ex.itens.length ? `<ul>${ex.itens.map((x, j) => `<li><input type="checkbox" id="ex-${j}" data-ex="${esc(c.id)}|${j}"${x.ok ? ' checked' : ''}><label class="txt" for="ex-${j}">${esc(x.t)}</label><button class="bt peq" type="button" data-a="exquem" data-id="${esc(c.id)}" data-k="${j}" aria-label="${esc(x.t)}: com ${x.quem === 'cliente' ? 'o cliente' : 'você'}. Trocar">${x.quem === 'cliente' ? 'Com o cliente' : 'Comigo'}</button></li>`).join('')}</ul>` : ''}<div class="linha">${btA('zap', c.id, 'exigencia', 'Avisar o cliente')}${btA('mov', c.id, 'cumprida', 'Já enviei ao INSS', 'forte')}</div></div>` : ''}
  ${pe?.d && !pe.situacao ? `<div class="ficha"><h3>Perícia ${pe.d < hoje() ? 'foi' : 'marcada'}: ${br(pe.d)}${pe.h ? ' às ' + esc(pe.h) : ''}</h3>${pe.local ? `<p>${esc(pe.local)}</p>` : ''}<div class="linha">${pe.d < hoje() ? btA('periciafoi', c.id, '', 'Dizer se compareceu', 'forte') : btA('zap', c.id, 'pericia1', 'Lembrar o cliente')}</div></div>` : ''}`;
}
const selSit = (id, i, x) => `<select class="sit" id="sit-${esc(id)}-${i}" data-sit="${esc(id)}|${i}" aria-label="Situação de ${esc(x.t)}">${opts(Rotina.SIT, Rotina.sitDoc(x))}</select>`;
document.addEventListener('change', ev => {
  const x = ev.target; let c, i;
  if (x.dataset.sit) { [c, i] = x.dataset.sit.split('|'); S.patch('casos', c, { docs: S.um('casos', c).docs.map((d, j) => j === +i ? { ...d, st: x.value, ok: x.value === 'certo', ...(x.value === 'pedi' ? { pedidoEm: hoje() } : x.value === 'refazer' ? { refezEm: hoje(), pedidoEm: '' } : {}) } : d) }).catch(falha); }
  if (x.dataset.ex) { [c, i] = x.dataset.ex.split('|'); const e = S.um('casos', c).exig; S.patch('casos', c, { exig: { ...e, itens: e.itens.map((t, j) => j === +i ? { ...t, ok: x.checked } : t) } }).catch(falha); }
});
// Conferência antes de protocolar
function confere(c) {
  const p = S.um('contatos', c.clienteId) || {}, rb = repDe(c), f = rb && Motor.forca(rb, marcDoCaso(c), respDe(p), parAno()), l = [[!!c.procData, 'Procuração assinada', 'Falta a data da procuração'], [!!p.cpf, 'CPF do cliente', 'Falta o CPF no cadastro'], [!!p.nascimento, 'Data de nascimento', 'Falta a data de nascimento'], [!!Rotina.fone(p.telefone), 'Telefone com DDD', 'Telefone sem DDD ou em branco']];
  if (f) l.push([!f.faltam.length, 'Documentos obrigatórios conferidos', `${f.faltam.length === 1 ? 'Falta 1 obrigatório' : `Faltam ${f.faltam.length} obrigatórios`}: ${f.faltam.slice(0, 3).map(d => d.nome).join(', ')}`]);
  return `<h3>Antes de protocolar</h3><ul class="confere">${l.map(([ok, s, n]) => `<li class="${ok ? '' : 'falta'}"><span class="m" aria-hidden="true">${ok ? '✓' : '!'}</span><span>${esc(ok ? s : n)}</span></li>`).join('')}</ul>`;
}
// O que costuma vir depois, para a movimentação já abrir no lugar certo.
function sugere(c) {
  if (!c?.id) return ['protocolo', 'exigencia', 'pericia', 'concedido', 'indeferido'];
  const f = faseDe(c), pe = c.pericia;
  if (f === 'recurso') return c.etapa === 'crps' ? ['recurso_sim', 'recurso_nao', 'exigencia', 'analise'] : ['recurso', 'obs'];
  if (f === 'concluido' || f === 'arquivo') return ['obs', 'recurso'];
  if (!c.protocolo && f !== 'inss') return ['protocolo', 'obs'];
  if (c.exig && !c.exig.enviada || c.etapa === 'exigencia') return ['cumprida', 'pericia', 'concedido', 'indeferido'];
  if (pe?.d && !pe.situacao) return ['pericia_feita', 'pericia_falta', 'pericia', 'concedido', 'indeferido'];
  return ['exigencia', 'pericia', 'concedido', 'indeferido', 'analise'];
}
function refazMov(tipo) { const t = pilha.at(-1), v = ler(), m = t.a.mem = { ...t.a.mem, ...v }; t.a = { id: v.casoId, tipo, mem: m }; reabrir(); const { tipo: _, cria, move, encerra, quando, resp, ...fica } = m; por(fica); const d = $('#c-d'); if (d.dataset.prazo && d.value) $('#c-quando').value = maisDias(d.value, +d.dataset.prazo); sujo = true; }

// ---------- O que fazer depois de registrar
let ultimoMov = null;
D.feito = ({ id, tipo, fez }) => {
  const mg = { protocolo: 'protocolo', exigencia: 'exigencia', pericia: 'pericia', pericia_feita: 'periciadepois', concedido: 'concedido', parcial: 'concedido', recurso_sim: 'concedido', indeferido: 'negado', recurso_nao: 'negado' }[tipo], dinheiro = ['concedido', 'parcial', 'recurso_sim'].includes(tipo);
  return { titulo: 'Registrado', sub: MOVS[tipo].nome, corpo: `<ul class="confere">${fez.map(t => `<li><span class="m" aria-hidden="true">✓</span><span>${esc(t)}</span></li>`).join('')}</ul><h3>Agora</h3><div class="escolhas">${mg ? btA('zap', id, mg, 'Avisar o cliente', 'forte larga') : ''}${dinheiro ? btA('lanccaso', id, 'receita', 'Cobrar honorários') : ''}${tipo === 'exigencia' ? btA('separar', id, '', 'Separar o que é meu e do cliente') : ''}${tipo === 'pericia_feita' || tipo === 'analise' ? '' : btA('tarefacaso', id, '', 'Criar outra tarefa')}</div>`, pe: '<button class="bt" type="button" data-a="fechar">Fechar</button><button class="bt leve dir" type="button" data-a="desfazmov">Desfazer tudo</button>' };
};

// ---------- WhatsApp
function dadosMsg(a) {
  const c = S.um('casos', a.id), p = S.um('contatos', a.contato || c?.clienteId) || {}, l = S.um('lancamentos', a.lanc), m = a.modelo, ex = c?.exig, pe = c?.pericia, us = usuario(euId()), d = c?.docs || [];
  const itens = m === 'exigencia' ? (ex?.itens || []).filter(x => x.quem === 'cliente' && !x.ok).map(x => x.t) : m === 'refazer' ? d.filter(x => Rotina.sitDoc(x) === 'refazer').map(x => x.t) : m === 'docs' ? idxDocs(a, d).map(i => d[i].t) : [];
  const data = m === 'protocolo' ? c?.der : m === 'exigencia' ? ex && Rotina.entrega(ex, hoje()) : /^pericia/.test(m) ? pe?.d : ['parcela', 'atraso'].includes(m) ? l?.venc : c?.consultado || hoje();
  return { p, c, l, v: { nome: Rotina.primeiro(p.nome), eu: us === 'Eu' ? '' : us, empresa: cfg().empresa.nome, lista: itens.map(x => '• ' + x).join('\n'), data: br(data), protocolo: c?.protocolo, hora: pe?.h, local: pe?.local, valor: l ? reais(l.valor) : '' } };
}
const idxDocs = (a, d) => a.docs || d.map((x, i) => i).filter(i => ['pedi', ''].includes(Rotina.sitDoc(d[i]))).sort((i, j) => (Rotina.sitDoc(d[j]) === 'pedi') - (Rotina.sitDoc(d[i]) === 'pedi')).slice(0, 5);
function montarMsg(a) {
  const x = dadosMsg(a); let t = textoMsg(a.modelo); if (!x.v.empresa) t = t.replace(/, da \{empresa\}/g, ''); if (!x.v.eu) t = t.replace(/ Aqui é \{eu\}\./g, '');
  if (!x.v.hora) t = t.replace(/, às \{hora\}/g, ''); if (!x.v.local) t = t.replace(/, em \{local\}/g, ''); return { ...x, ...Rotina.montar(t, x.v) };
}
const FALTA = { nome: 'nome do cliente', eu: 'seu nome, em Configurações, Equipe', empresa: 'nome da empresa, em Configurações', lista: 'os itens da lista', data: 'a data', protocolo: 'o número do protocolo', valor: 'o valor' };
D.zap = a => {
  const c = S.um('casos', a.id), m = a.modelo ||= c ? 'semnovidade' : 'primeiro', { p, texto, faltam } = montarMsg(a), l = Rotina.link(p.telefone, texto), lista = Rotina.MSGS.filter(x => x.id === m || (c ? !['parcela', 'atraso'].includes(x.id) : ['primeiro', 'retorno'].includes(x.id)));
  return { titulo: `Mensagem para ${p.nome || 'o cliente'}`, corpo: campos(`${F('modelo', 'Assunto', 'select', m, { op: lista, w: 'i', at: 'data-refaz="zap"' })}${F('txt', 'Texto', 'area', texto, { w: 'i', r: 9, dica: 'Pode mudar antes de enviar. Não escreva CPF, doença nem senha.' })}`) + (faltam.length ? `<p style="margin-top:14px"><span class="tag y">Falta preencher</span> ${esc(faltam.map(k => FALTA[k] || k).join(', '))}</p>` : '') + (l ? '' : `<p style="margin-top:14px"><span class="tag y">Sem WhatsApp</span> ${p.telefone ? 'O telefone precisa do DDD e do número completo.' : 'Este cliente está sem telefone.'} ${p.id ? lk('contato', p.id, 'Corrigir cadastro') : ''}</p>`),
    pe: `${l ? `<a class="bt forte" id="zap-abre" href="${esc(l)}" target="_blank" rel="noopener">Abrir no WhatsApp</a>` : ''}${btA('copiamsg', '', '', 'Copiar texto')}${btA('enviei', '', '', 'Já enviei', 'dir')}` };
};
dlg.addEventListener('input', ev => { const a = pilha.at(-1); if (a?.n === 'zap' && ev.target.name === 'txt' && $('#zap-abre')) $('#zap-abre').href = Rotina.link(dadosMsg(a.a).p.telefone, ev.target.value); });
D.editamsg = ({ id }) => { const m = Rotina.MSGS.find(x => x.id === id); return { titulo: m.nome, corpo: campos(F('txt', 'Texto', 'area', textoMsg(id), { w: 'i', r: 10, dica: `Palavras preenchidas sozinhas neste texto: ${[...new Set(m.texto.match(/\{\w+\}/g))].join(', ')}` })), pe: peSalvar(null, btA('msgpadrao', id, '', 'Voltar ao original', 'dir')), salvar: v => S.cfgPatch({ mensagens: { ...cfg().mensagens, [id]: v.txt.trim() } }) }; };
D.pedirdocs = ({ id }) => {
  const c = S.um('casos', id), rb = repDe(c), r = Motor.completar(respDe(S.um('contatos', c.clienteId))), par = parAno(), l = (c.docs || []).map((d, i) => [d, i, rb?.documentos.find(x => x.id === d.rid)]).filter(([d, , b]) => ['', 'pedi', 'refazer'].includes(Rotina.sitDoc(d)) && (!b?.quando || Motor.testar(b.quando, r, par) !== false)), ord = b => b ? ['obrigatorio', 'recomendado', 'opcional'].indexOf(b.nivel) : 0; l.sort((x, y) => ord(x[2]) - ord(y[2]));
  return { titulo: 'Pedir documentos', sub: cliente(c), corpo: l.length ? `<p class="nota" style="margin-bottom:12px">Pedir poucos por vez funciona melhor. Já deixei marcados os 5 primeiros.</p>${campos(l.map(([d, i, b], j) => F('d' + i, `${esc(d.t)}${b && b.nivel !== 'obrigatorio' ? ` <span class="nota">(${b.nivel})</span>` : ''}`, 'check', j < 5, { w: 'i' })).join(''))}` : '<p class="vazio">Não falta pedir nenhum documento.</p>', pe: l.length ? '<button class="bt forte" type="submit">Montar mensagem</button>' : '',
    salvar(v) { const docs = l.map(x => x[1]).filter(i => v['d' + i]); if (!docs.length) throw new Error('Marque pelo menos um documento.'); if (docs.length > 8) throw new Error('Escolha no máximo 8 por mensagem.'); return () => trocar('zap', { id, modelo: 'docs', docs }); } };
};

// ---------- Ronda do Meu INSS, um pedido por vez
D.ronda = a => {
  a.pula ||= []; a.lista ||= (() => { const l = Rotina.ronda(S.lista('casos'), faseDe, hoje()), v = l.filter(r => r.dias >= r.cada); return (v.length ? v : l.filter(r => r.dias > 0)).map(r => r.c.id); })();
  const falta = a.lista.filter(id => { const c = S.um('casos', id); return c && c.consultado !== hoje() && !a.pula.includes(id); }), c = S.um('casos', falta[0]), n = a.lista.length;
  if (!c) return { titulo: 'Ronda do Meu INSS', vivo: true, corpo: `<p class="vazio">${n ? 'Ronda concluída.' : 'Todos os pedidos já foram conferidos hoje.'}${a.pula.length ? ` ${pl(a.pula.length, 'pedido pulado', 'pedidos pulados')}.` : ''}</p>`, pe: '<button class="bt forte" type="button" data-a="fechar">Fechar</button>' };
  const p = S.um('contatos', c.clienteId) || {}, vi = Rotina.vistoEm(c);
  return { titulo: 'Ronda do Meu INSS', sub: `Pedido ${n - falta.length + 1} de ${n}`, vivo: true, corpo: `<div class="trilho" style="margin-bottom:18px" aria-hidden="true">${a.lista.map(id => `<i class="${id === c.id ? 'aqui' : falta.includes(id) ? '' : 'antes'}"></i>`).join('')}</div><h3>${lk('caso', c.id, p.nome || 'Cliente')}</h3><p>${esc(servico(c.servico))}</p><p class="nota">${esc(etapaDe(c.etapa).nome)}. Conferido pela última vez em ${br(vi)}.</p><div class="ficha" style="margin-top:14px"><span class="nota">Protocolo</span><div class="prot">${esc(c.protocolo)}</div><div class="linha">${btA('copia', c.protocolo, '', 'Copiar protocolo')}${p.cpf ? btA('copia', p.cpf, '', 'Copiar CPF') : ''}<a class="bt" href="https://meu.inss.gov.br" target="_blank" rel="noopener">Abrir Meu INSS</a></div></div><h3>O que apareceu lá?</h3><div class="escolhas">${btA('rondaok', c.id, '', 'Nada mudou', 'forte larga')}${faseDe(c) === 'recurso' ? btA('mov', c.id, 'recurso_sim', 'Recurso aceito') + btA('mov', c.id, 'recurso_nao', 'Recurso negado') : btA('mov', c.id, 'exigencia', 'Pediram mais coisas') + btA('mov', c.id, 'pericia', 'Marcaram perícia') + btA('mov', c.id, 'concedido', 'Aprovado') + btA('mov', c.id, 'indeferido', 'Negado')}${btA('mov', c.id, 'parcial', 'Outra coisa')}</div>`, pe: btA('rondapula', c.id, '', 'Pular este') + '<button class="bt dir" type="button" data-a="fechar">Parar por aqui</button>' };
};
D.periciafoi = ({ id }) => { const c = S.um('casos', id) || {}, p = c.pericia || {}; return { titulo: 'A pessoa foi à perícia?', sub: `${cliente(c)}, ${br(p.d)}`, corpo: `<div class="escolhas">${btA('periciasim', id, '', 'Foi e foi atendida', 'forte larga')}${btA('trocamov', id, 'pericia_falta', 'Não foi')}${btA('trocamov', id, 'pericia', 'Remarcaram')}</div><p class="nota" style="margin-top:14px">Quer perguntar antes? ${lk('zapfoi', id, 'Mandar mensagem')}</p>`, pe: '' }; };

// ---------- Contato rápido e retorno
const campoCampanha = v => F('campanha', 'Campanha ou anúncio', 'text', v, { at: 'list="dl-camp"', dica: 'Exemplo: gestantes, idosos' }) + `<datalist id="dl-camp">${[...new Set(S.lista('contatos').map(p => p.campanha).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
// Nome repetido: avisa uma vez e deixa salvar na segunda.
let nomeAvisado = '';
function conferirNome(nome) { const k = norm(nome), x = S.lista('contatos').find(p => norm(p.nome) === k); if (x && nomeAvisado !== k) { nomeAvisado = k; throw erroCampo('nome', `Já existe ${x.nome}${x.telefone ? ', ' + x.telefone : ''}. Se for outra pessoa, salve de novo.`); } nomeAvisado = ''; }
D.rapido = () => ({ titulo: 'Contato rápido', corpo: campos(`${F('nome', 'Nome', 'text', '', { req: 1, w: 'i' })}${F('telefone', 'WhatsApp com DDD', 'tel')}${F('origem', 'Como chegou', 'select', '', { op: cfg().origens, vazio: 'Escolha' })}${campoCampanha('')}${F('retorno', 'Falar de novo em', 'date', '', { dica: 'Em branco, entra na fila de hoje.' })}${F('disse', 'O que a pessoa disse', 'area', '', { w: 'i', r: 2 })}`), pe: '<button class="bt forte" type="submit">Salvar</button><button class="bt" type="button" data-a="fechar">Cancelar</button>',
  async salvar(v) { v.nome = v.nome.trim(); if (!v.nome) throw erroCampo('nome', 'Preencha o nome.'); conferirNome(v.nome); const n = await S.put('contatos', { ...v, tipo: 'Cliente', nacionalidade: 'Brasileira', criado: hoje() }); return () => { fechar(); toast(`${n.nome} entrou no CRM.`, () => A.verperfil(n.id), false, 'Ver benefícios'); }; } });
D.retorno = ({ id }) => { const p = S.um('contatos', id) || {}; return { titulo: 'Falar de novo', sub: p.nome, corpo: campos(`${F('retorno', 'Quando', 'date', p.retorno, { dica: 'No dia, aparece em Meu dia.' })}${F('retornoMotivo', 'Por quê', 'text', p.retornoMotivo, { dica: 'Exemplo: completa 62 anos' })}${F('naoChamar', 'A pessoa pediu para não ser chamada', 'check', p.naoChamar, { w: 'i' })}`), pe: peSalvar(), salvar: v => S.patch('contatos', id, v) }; };

async function copiar(t) { try { await navigator.clipboard.writeText(t); toast('Copiado.'); } catch { const x = document.createElement('textarea'); x.value = t; (dlg.open ? dlg : document.body).append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); toast(ok ? 'Copiado.' : 'Não consegui copiar. Selecione o texto e copie.', null, !ok); } }
Object.assign(A, {
  menumais: () => { document.body.classList.toggle('menu-aberto'); desenhar(); }, diamais: id => { V['dia' + id] = 1; desenhar(); },
  zap: (id, k = '') => { const [modelo, lanc] = k.split('|'); abrir('zap', { id, modelo, lanc }); }, zapfoi: id => trocar('zap', { id, modelo: 'periciadepois' }), zapcontato: (id, k) => { const c = S.lista('casos').find(c => c.clienteId === id && faseDe(c) !== 'arquivo'); abrir('zap', k || !c ? { contato: id, modelo: k || 'primeiro' } : { id: c.id }); },
  copia: copiar, copiamsg: () => copiar($('#c-txt').value),
  enviei: async () => {
    const a = pilha.at(-1).a, { c, p } = dadosMsg(a), txt = $('#c-txt').value, h = hoje(), m = a.modelo; if (/\{\w+\}/.test(txt)) throw new Error('Ainda há palavras entre chaves no texto.');
    if (p.id) await S.patch('contatos', p.id, { ultimoContato: h, ...(p.retorno && p.retorno <= h ? { retorno: '', retornoMotivo: '' } : {}) });
    if (c) { const o = { andamentos: [...(c.andamentos || []), { id: uid(), d: h, tipo: 'msg', modelo: m, txt: Rotina.MSGS.find(x => x.id === m)?.nome || '', por: euId() }] }; if (c.retorno && c.retorno <= h) o.retorno = ''; if (m === 'docs') { const ix = idxDocs(a, c.docs || []); o.docs = c.docs.map((d, i) => ix.includes(i) ? { ...d, st: 'pedi', pedidoEm: h } : d); } if (m === 'refazer') o.docs = c.docs.map(d => Rotina.sitDoc(d) === 'refazer' ? { ...d, st: 'pedi', pedidoEm: h } : d); await S.patch('casos', c.id, o); }
    sujo = false; fechar(); toast('Mensagem anotada.', async () => { if (p.id) await S.put('contatos', p); if (c) await S.put('casos', c); });
  },
  msgpadrao: async id => { const m = { ...cfg().mensagens }; delete m[id]; await S.cfgPatch({ mensagens: m }); sujo = false; fechar(); toast('Texto original de volta.'); }, editamsg: id => abrir('editamsg', { id }),
  adiar: async (id, k) => { const [c, i] = id.split('/'), x = S.um(c, i); await S.patch(c, i, { avisos: { ...x.avisos, [k]: maisDias(hoje(), 1) } }); toast('Volta amanhã.', () => S.patch(c, i, { avisos: x.avisos || {} })); },
  ronda: () => abrir('ronda', {}), rondaok: async id => { await S.patch('casos', id, { consultado: hoje() }); }, rondapula: id => { pilha.at(-1).a.pula.push(id); reabrir(); },
  pedirdocs: id => abrir('pedirdocs', { id }), casodocs: id => abrir('caso', { id, aba: 'docs' }), retorno: id => abrir('retorno', { id }), periciafoi: id => abrir('periciafoi', { id }), trocamov: (id, k) => trocar('mov', { id, tipo: k }),
  periciasim: async id => { const c = S.um('casos', id); await S.patch('casos', id, { pericia: { ...c.pericia, situacao: 'foi' } }); await andar(id, 'pericia_feita', ''); const ts = pendentes().filter(x => x.casoId === id && x.tipo === 'pericia'); for (const t of ts) await S.patch('tarefas', t.id, { status: 'feita', feitaEm: agora() }); fechar(); toast('Perícia anotada como realizada.', async () => { await S.put('casos', c); for (const t of ts) await S.put('tarefas', t); }); },
  mov: (id, k) => abrir('mov', { id, tipo: k === 'parcial' ? undefined : k }), movtipo: id => refazMov(id), separar: id => trocar('caso', { id }),
  exquem: async (id, k) => { const e = S.um('casos', id).exig; await S.patch('casos', id, { exig: { ...e, itens: e.itens.map((t, j) => j === +k ? { ...t, quem: t.quem === 'cliente' ? 'eu' : 'cliente' } : t) } }); },
  desfazmov: async () => { const u = ultimoMov; if (!u) return fechar(); ultimoMov = null; await u(); fechar(); toast('Movimentação desfeita.'); }, desfazacao: async i => { const [x] = DESFEITOS.splice(+i, 1); if (x) { await x.f(); toast('Desfeito.'); desenhar(); } },
});
