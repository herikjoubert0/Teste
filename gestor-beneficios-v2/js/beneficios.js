// Telas do repertório: quem se encaixa, blocos de documentos e especialistas.
const REPA = window.REP?.areas || [], REPF = window.REP?.formularios || { secoes: [], perguntas: [], atalhos: [], formularios: [] };
const CURTO = { maternidade: 'Maternidade e família', aposentadorias: 'Aposentadorias', rural: 'Rural', incapacidade: 'Incapacidade e acidente', bpc: 'BPC/LOAS', dependentes: 'Pensão e reclusão', 'especial-pcd': 'Especial e PcD', 'cnis-processo': 'CNIS e processo' }, curto = a => CURTO[a.area] || a.titulo;
REPA.sort((a, b) => Object.keys(CURTO).indexOf(a.area) - Object.keys(CURTO).indexOf(b.area));
const BEN = new Map(REPA.flatMap(a => a.beneficios.map(b => [b.id, Object.assign(b, { area: a.area, areaNome: a.titulo })])));
const PERG = new Map(REPF.perguntas.map(q => [q.id, q]));
const parAno = () => { const p = window.REP?.parametros || {}, a = hoje().slice(0, 4); return p[a] || p[Object.keys(p).filter(k => /^\d{4}$/.test(k)).sort().pop()] || {}; };
const repDe = c => BEN.get(String(c?.servico || '').replace(/^rep:/, '')) || null;
Object.assign(V, { pCont: '', pR: {}, pForm: 'rapido', pTodos: '', bq: '', bArea: '', sim: {}, dq: '', eArea: REPA[0]?.area || '', pSec: '', bAberta: '' });
const NIVEL = { obrigatorio: 'Obrigatórios', recomendado: 'Recomendados', opcional: 'Opcionais que ajudam' }, FORTE = { forte: ['g', 'forte'], media: ['y', 'média'], fraca: ['r', 'fraca'] };
const respDe = p => ({ ...(p?.nascimento ? { idade: idade(p.nascimento) } : {}), ...(p?.perfil || {}) });

const medidor = (f, g) => `<div class="medidor ${f.cor}"><div class="linha"><b class="${g ? 'gde' : ''}">${f.p}%</b><span class="faixa">${f.nome}</span></div><div class="regua" role="meter" aria-label="Chance pela documentação" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${f.p}" aria-valuetext="${f.p}%, ${f.nome}"><i style="width:${f.p}%"></i></div>${g ? '<div class="regua-leg"><span>só com os obrigatórios</span></div>' : ''}</div>`;
const perguntaVisivel = (q, r) => q && (!q.mostrar || Motor.testar(q.mostrar, Motor.completar(r), parAno()) !== false);
// Um campo de resposta. pre evita ids repetidos quando a mesma pergunta aparece duas vezes.
function campoPerg(q, r, pre = 'p') {
  const v = r[q.id], id = `${pre}-${q.id}`, ops = q.tipo === 'sim_nao' ? [[true, 'Sim'], [false, 'Não']] : q.opcoes;
  const c = q.tipo === 'sim_nao' || (q.tipo === 'opcao' && ops.length <= 4) ? `<div class="esc" role="group" aria-label="${esc(q.texto)}">${ops.map(([k, n]) => `<button type="button" data-a="resp" data-k="${esc(q.id)}" data-id="${esc(JSON.stringify(k))}" aria-pressed="${v === k}">${esc(n)}</button>`).join('')}</div>`
    : q.tipo === 'opcao' ? `<select id="${id}" data-p="${esc(q.id)}">${opts(ops, v, 'Não sei')}</select>` : q.tipo === 'texto' ? `<input id="${id}" data-p="${esc(q.id)}" value="${esc(v)}">` : q.tipo === 'data' ? `<input type="date" id="${id}" data-p="${esc(q.id)}" value="${esc(v)}">` : `<input inputmode="decimal" autocomplete="off" id="${id}" data-p="${esc(q.id)}" value="${esc(String(v ?? '').replace('.', ','))}">`;
  return `<div class="perg"><label${/<(select|input)/.test(c) ? ` for="${id}"` : ''}>${esc(q.texto)}</label>${c}${q.ajuda ? `<small class="nota">${esc(q.ajuda)}</small>` : ''}</div>`;
}
const temResposta = r => Object.values(r).some(v => v !== null && v !== '' && v !== undefined);
function corNota(e) { return e.falhou ? 'r' : e.nota >= 7.5 ? 'g' : 'y'; }

T.perfil = () => {
  const r = V.pR, par = parAno(), todos = [...BEN.values()], fm = formAtual(), base = fm && fm.id !== 'completo' ? todos.filter(b => fm.beneficios.includes(b.id)) : todos;
  const av = base.map(b => [b, Motor.encaixe(b, r, par)]).sort((a, b) => a[1].falhou - b[1].falhou || b[1].nota - a[1].nota || b[1].sabidos - a[1].sabidos), bons = av.filter(x => !x[1].falhou), ruins = av.filter(x => x[1].falhou);
  const prox = Motor.proxima(bons.filter(x => x[1].sabidos > 0 && !x[1].semSinal).slice(0, 4).map(x => x[0]), r, par, v => perguntaVisivel(PERG.get(v), r)) || Motor.proxima(base, r, par, v => perguntaVisivel(PERG.get(v), r)), qs = (fm ? fm.perguntas : [...new Set([...Object.keys(r), 'sexo', 'idade', 'trabalho', 'tempo_contribuicao', 'maternidade', 'incapacidade', 'deficiencia', 'renda_por_pessoa', 'morte', 'preso'])]).map(k => PERG.get(k)).filter(q => perguntaVisivel(q, r));
  const ps = r => { const s = {}; qs.forEach(q => (s[q.secao || ''] ||= []).push(q)); return [...REPF.secoes.filter(x => s[x.id]), ...(s[''] ? [{ id: '', titulo: 'Outras' }] : [])].map(x => ({ ...x, l: s[x.id] })); };
  const seqs = ps(r), i = Math.max(0, Math.min(seqs.findIndex(x => x.id === V.pSec) < 0 ? 0 : seqs.findIndex(x => x.id === V.pSec), seqs.length - 1)), sc = seqs[i], pv = x => x.l.filter(q => r[q.id] !== undefined && r[q.id] !== '').length;
  const cart = ([b, e]) => {
    const k = x => x.v === null && x.manual ? 'm' : String(x.v), ord = ['true', 'null', 'm', 'false'], its = [...e.itens].sort((a, b) => ord.indexOf(k(a)) - ord.indexOf(k(b))), n = v => its.filter(x => k(x) === v).length, ok = n('true'), no = its.filter(x => x.v === false), cl = { true: 'ok', null: '', m: 'conferir', false: 'nao' };
    const tx = [`${ok} de ${its.length} ${ok === 1 ? 'confirmado' : 'confirmados'}`, n('null') && `${n('null')} a perguntar`, n('m') && `${n('m')} a conferir no documento`].filter(Boolean).join(' · ');
    return `<li><div class="nota-g ${corNota(e)}">${ok || e.falhou ? `<b>${esc(String(e.nota).replace('.', ','))}</b><span>de 10</span>` : '<b aria-hidden="true">–</b><span>Falta perguntar</span>'}</div><div class="txt">${lk('bloco', b.id, b.nome)}<div class="trilho" role="img" aria-label="${tx}${no.length ? `, ${no.length} não cumpre` : ''}">${its.map(x => `<i class="${cl[k(x)]}"></i>`).join('')}</div><div class="conta">${e.futuro ? `<b>${e.futuro}</b> · ` : ''}${tx}</div>${no.map(x => `<div class="conta"><b>Não cumpre:</b> ${esc(x.texto)}. ${esc(x.seNao)}</div>`).join('')}</div></li>`;
  };
  return `<div class="cab"><h1>Quem se encaixa</h1><button class="bt leve" data-a="formword">Baixar formulário em branco</button><button class="bt" data-a="perfilnovo">Novo atendimento</button><button class="bt forte" data-a="perfilsalva">Salvar no cliente</button></div>
  <div class="rot" role="group" aria-label="Quem você está atendendo">${PUBLICOS.map(([k, n]) => `<button type="button" data-a="publico" data-id="${k}" aria-pressed="${V.pForm === 'pub:' + k}">${n}</button>`).join('')}</div>
  <div class="linha filtros">${filtro('pCont', 'Cliente', opContatos(), 'Pessoa sem cadastro')}${filtro('pForm', 'Formulário', [['rapido', 'Perguntas rápidas'], ...PUBLICOS.map(([k, n]) => ['pub:' + k, 'Triagem: ' + n]), ...REPF.formularios.map(f => [f.id, f.nome])])}</div>
  <div class="duas perfil"><section class="p-car"><h2>O que você já sabe</h2><div class="chips car" role="group" aria-label="Características da pessoa">${GRUPOS_AT.map(([n, l]) => `<h3>${n}</h3>${l.map(j => { const a = REPF.atalhos[j]; return a ? `<button type="button" data-a="atalho" data-id="${j}" aria-pressed="${Object.entries(a.r).every(([k, v]) => r[k] === v)}">${esc(a.nome)}</button>` : ''; }).join('')}`).join('')}</div></section>
  <section class="p-res"><h2>Benefícios possíveis</h2>${temResposta(r) ? `${prox ? `<div class="prox"><span class="nota">Pergunta que mais ajuda agora</span>${campoPerg(PERG.get(prox), r, 'px')}</div>` : ''}<ul class="lista rank">${bons.slice(0, V.pTodos ? 99 : 8).map(cart).join('')}</ul>${bons.length > 8 && !V.pTodos ? `<button class="bt" data-a="pertodos">Ver os outros ${bons.length - 8}</button>` : ''}${ruins.length ? `<details><summary>Não se encaixa agora em ${ruins.length}</summary><ul class="lista rank">${ruins.map(cart).join('')}</ul></details>` : ''}` : '<div class="vazio-b"><div class="trilho"><i class="ok"></i><i></i><i></i></div><h3>Marque o que você já sabe da pessoa</h3><p>A lista aparece aqui, do mais provável ao menos provável, com a próxima pergunta que vale a pena fazer.</p></div>'}</section>
  <section class="p-perg"><h2>${fm ? 'Perguntas' : 'Respostas'}</h2>${fm?.para ? `<p class="nota" style="margin-bottom:12px">${esc(fm.para)}</p>` : ''}${fm && seqs.length > 1 ? `<div class="secoes"><div class="linha"><b>${esc(sc.titulo)}</b><span class="nota">Parte ${i + 1} de ${seqs.length}, ${pv(sc)} de ${sc.l.length} respondidas</span></div><div class="trilho" aria-hidden="true">${seqs.map((x, j) => `<i class="${j === i ? 'aqui' : pv(x) ? 'antes' : ''}"></i>`).join('')}</div></div>${sc.l.map(q => campoPerg(q, r)).join('')}<div class="linha secoes-pe">${i ? btA('psec', seqs[i - 1].id, '', 'Voltar') : ''}${i < seqs.length - 1 ? btA('psec', seqs[i + 1].id, '', `Seguir: ${seqs[i + 1].titulo}`, 'forte') : '<span class="nota">Última parte. Confira os benefícios e salve.</span>'}</div>` : seqs.map(x => `<h3 class="sec">${esc(x.titulo)}</h3>${x.l.map(q => campoPerg(q, r)).join('')}`).join('')}</section></div>
  <p class="nota" style="margin-top:20px">A nota compara as respostas com os requisitos do repertório. Quem decide é o INSS. O que você marca fica guardado neste aparelho até o fim do dia ou até abrir o caso.</p>`;
};

// Triagem por público: junta as perguntas mais usadas daquela área.
const PUBLICOS = [['maternidade', 'Grávida ou bebê'], ['incapacidade', 'Doente ou acidentado'], ['bpc', 'Idoso ou com deficiência, renda baixa'], ['aposentadorias', 'Quer se aposentar'], ['rural', 'Trabalha na roça'], ['dependentes', 'Perdeu familiar ou tem preso']];
const GRUPOS_AT = [['Pessoa', [0, 1]], ['Família', [2, 3, 4, 5, 6, 26, 27, 28, 29]], ['Trabalho', [7, 8, 9, 10, 11, 12, 13, 14, 32]], ['Saúde', [15, 16, 17, 18, 19, 20]], ['No INSS', [21, 22, 23, 24, 25, 30, 31]]];
function formAtual() {
  if (!V.pForm.startsWith('pub:')) return REPF.formularios.find(f => f.id === V.pForm);
  const k = V.pForm.slice(4), bs = [...BEN.values()].filter(b => b.area === k).map(b => b.id), n = {}; REPF.formularios.filter(f => f.id !== 'completo' && f.beneficios.some(b => bs.includes(b))).forEach(f => f.perguntas.forEach(q => n[q] = (n[q] || 0) + 1));
  return { id: V.pForm, nome: 'Triagem', beneficios: bs, perguntas: REPF.perguntas.map(q => q.id).filter(q => n[q] >= Math.max(1, bs.length * .3)) };
}
// Rascunho do atendimento: só neste aparelho e só no mesmo dia.
let _rasc = ''; const tirarRascunho = () => { _rasc = ''; lembrar('rascunho', ''); };
function guardarRascunho() { if (!temResposta(V.pR) && !Object.keys(V.sim).length) { if (_rasc) tirarRascunho(); return; } const j = JSON.stringify({ d: hoje(), pR: V.pR, pCont: V.pCont, sim: V.sim, pForm: V.pForm, pSec: V.pSec }); if (j !== _rasc) { _rasc = j; lembrar('rascunho', j); } }
function lerRascunho() { try { const { d, ...x } = JSON.parse(lembrar('rascunho') || '{}'); if (d === hoje()) Object.assign(V, x); else if (d) tirarRascunho(); } catch { } }
function novoAtendimento() { V.pR = {}; V.pCont = ''; V.sim = {}; V.pTodos = ''; V.pSec = ''; V.pForm = 'rapido'; }
function trocarCliente(id, limpa) {
  const a = { pR: V.pR, pCont: V.pCont, sim: V.sim }, soma = !limpa && id && !a.pCont && temResposta(a.pR), tinha = temResposta(a.pR) || Object.keys(a.sim).length;
  if (id === a.pCont && id) return; V.pCont = id; V.pR = id ? { ...respDe(S.um('contatos', id)), ...(soma ? a.pR : {}) } : {}; if (!soma) V.sim = {};
  if (tinha) setTimeout(() => toast(soma ? 'Juntei as respostas de agora com as do cliente.' : 'Troquei para as respostas deste cliente.', () => { Object.assign(V, a); desenhar(); }));
}
const quemAtende = () => V.pCont ? S.um('contatos', V.pCont)?.nome || 'Cliente' : 'pessoa sem cadastro';

// Busca por benefício, documento ou variação ("recibo de terra", "certidão").
function acharBlocos(q) {
  const ts = termos(q); if (!ts.length) return [...BEN.values()].map(b => ({ b, n: 1, docs: [] }));
  const busca = bate => [...BEN.values()].map(b => { const docs = b.documentos.map(d => [d, d.variacoes.filter(v => bate(v.nome + ' ' + (v.obs || '')))]).filter(([d, v]) => v.length || bate(docTxt(d))); return { b, docs, n: (bate(b.nome) ? 100 : 0) + (bate(b.resumo + ' ' + b.quem.join(' ')) ? 20 : 0) + Math.min(docs.length, 10) }; }).filter(x => x.n).sort((x, y) => y.n - x.n);
  const l = busca(t => casa(ts, t)); if (l.length || ts.length < 2) return l;
  const p = busca(t => ts.some(x => casa([x], t))).slice(0, 20); p.parecido = true; return p;
}
const docTxt = d => d.nome + ' ' + d.paraQue;
T.blocos = () => {
  const ach = acharBlocos(V.bq), l = ach.filter(x => !V.bArea || x.b.area === V.bArea), item = ({ b, docs }) => { const n = (k, u, p) => { const q = b.documentos.filter(d => d.nivel === k).length; return q ? pl(q, u, p) : ''; }; return `<button class="bloco" data-a="bloco" data-id="${esc(b.id)}"><h3>${esc(b.nome)}</h3><p>${esc(b.resumo)}</p>${docs.length ? `<div class="achou">${docs.slice(0, 3).map(([d, v]) => `<div><b>${esc(v[0]?.nome || d.nome)}</b> serve para: ${esc(d.nome)}</div>`).join('')}</div>` : ''}<div class="nota">${[n('obrigatorio', 'obrigatório', 'obrigatórios'), n('recomendado', 'recomendado', 'recomendados'), n('opcional', 'opcional', 'opcionais')].filter(Boolean).join(' · ')}</div>${V.sim[b.id] ? medidor(Motor.forca(b, V.sim[b.id], V.pR, parAno())) : ''}</button>`; };
  return `<div class="cab"><h1>Blocos de documentos</h1></div><div class="linha filtros"><label style="flex:1 1 320px;max-width:560px">Pesquisar benefício ou documento<input id="f-bq" data-f="bq" type="search" value="${esc(V.bq)}" placeholder="Exemplo: pensão, recibo de terra, certidão" style="width:100%"></label>${filtro('bArea', 'Área', REPA.map(a => [a.area, curto(a)]), 'Todas')}</div>
  ${ach.parecido ? '<p class="nota" style="margin-bottom:12px">Nada com todas essas palavras. Estes são os mais parecidos.</p>' : ''}${l.length ? (V.bq || V.bArea ? `<div class="blocos">${l.map(item).join('')}</div>` : REPA.map(a => { const la = l.filter(x => x.b.area === a.area), ab = V.bAberta === a.area; return `<section class="area"><button type="button" id="ar-${esc(a.area)}" data-a="abrearea" data-id="${esc(a.area)}" aria-expanded="${ab}">${svg('<path d="m9 6 6 6-6 6"/>')}<b>${esc(curto(a))}</b><span>${pl(la.length, 'benefício', 'benefícios')}</span></button>${ab ? `<div class="blocos">${la.map(item).join('')}</div>` : ''}</section>`; }).join('')) : '<p class="vazio">Nada encontrado. Tente uma palavra só, como "terra" ou "união".</p>'}`;
};

// Lista de documentos com variações. alvo: "sim:<benefício>" ou "caso:<caso>".
function docsRep(b, marc, resp, alvo, links = {}) {
  const r = Motor.completar(resp), par = parAno(), q = termos(V.dq), f = Motor.forca(b, marc, resp, par);
  const doc = d => { const tem = marc[d.id] !== undefined, vi = marc[d.id], qd = d.quando ? Motor.testar(d.quando, r, par) : true; return `<li class="${tem ? 'tem' : ''}"><input type="checkbox" id="d-${esc(d.id)}" data-m="${esc(alvo)}" data-d="${esc(d.id)}"${tem ? ' checked' : ''}><div class="txt"><label for="d-${esc(d.id)}"><b>${esc(d.nome)}</b></label>${qd === null ? `<div><span class="tag y">Só em alguns casos</span> <span class="nota">${esc(d.quandoTexto || '')}</span></div>` : ''}<div class="nota">${esc(d.paraQue)}</div>${tem ? `<select id="v-${esc(d.id)}" data-m="${esc(alvo)}" data-d="${esc(d.id)}" aria-label="Qual documento a pessoa tem">${opts(d.variacoes.map((v, i) => [i, `${v.nome} (prova ${FORTE[v.forca][1]})`]), vi, 'Qual a pessoa tem?')}</select>` : ''}${links[d.id] ? `<div class="cab-doc">${selSit(alvo.slice(5), links[d.id].i, links[d.id])}<button class="bt peq" type="button" style="margin-top:6px" data-a="doc" data-k="${esc(alvo.slice(5))}" data-id="${links[d.id].i}">Link do arquivo</button>${urlOk(links[d.id].link) ? `<a style="margin-top:10px" href="${esc(links[d.id].link)}" target="_blank" rel="noopener">Abrir</a>` : ''}</div>` : ''}<details${q.length ? ' open' : ''}><summary>${d.variacoes.length} ${d.variacoes.length === 1 ? 'opção aceita' : 'opções e variações'}</summary><ul class="vars">${d.variacoes.map(v => `<li><span class="tag ${FORTE[v.forca][0]}">${FORTE[v.forca][1]}</span> <b>${esc(v.nome)}</b>${v.obs ? `<div class="nota">${esc(v.obs)}</div>` : ''}</li>`).join('')}</ul>${d.base ? `<p class="nota">${esc(d.base)}${d.confianca === 'conferir' ? '. Conferir na norma.' : ''}</p>` : ''}</details></div></li>`; };
  const vis = b.documentos.filter(d => q.length ? casa(q, docTxt(d)) || d.variacoes.some(v => casa(q, v.nome + ' ' + (v.obs || ''))) : !d.quando || Motor.testar(d.quando, r, par) !== false);
  return `<div class="topo-forca">${medidor(f, true)}<p class="nota">${f.falha.length ? `Pelas respostas, falta: ${esc(f.falha[0].texto)}.` : f.faltam.length ? `${f.faltam.length === 1 ? 'Falta 1 obrigatório' : `Faltam ${f.faltam.length} obrigatórios`}: ${esc(f.faltam.slice(0, 3).map(d => d.nome).join(', '))}${f.faltam.length > 3 ? '…' : ''}.` : 'Todos os obrigatórios reunidos. Os recomendados e opcionais aumentam a chance.'} É uma estimativa pela documentação, não uma estatística do INSS.</p></div>
  <label class="busca-doc">Pesquisar neste bloco<input id="f-dq" data-f="dq" type="search" value="${esc(V.dq)}" placeholder="Exemplo: recibo, certidão, atestado"></label>
  ${Object.entries(NIVEL).map(([k, n]) => { const l = vis.filter(d => d.nivel === k); return l.length ? `<section class="nivel ${k}"><h3>${n}</h3><ul class="lista">${l.map(doc).join('')}</ul></section>` : ''; }).join('') || '<p class="vazio">Nenhum documento com esse nome aqui.</p>'}`;
}
D.bloco = ({ id, aba = 'docs' }) => {
  const b = BEN.get(id); if (!b) return { titulo: 'Bloco não encontrado', corpo: '', pe: '' }; const e = Motor.encaixe(b, V.pR, parAno()), cj = x => x.confianca === 'conferir' ? ' <span class="tag y">Conferir</span>' : '';
  const lista = l => `<ul class="simples">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const corpo = {
    docs: () => `<div class="linha atende"><span>Atendendo: <b>${esc(quemAtende())}</b></span>${temResposta(V.pR) || Object.keys(V.sim).length ? '<button class="lk" type="button" data-a="perfilnovo">Novo atendimento</button>' : ''}</div>` + docsRep(b, V.sim[id] || {}, V.pR, 'sim:' + id),
    req: () => `<h3>Para quem é</h3>${lista(b.quem.map(esc))}<h3>Requisitos</h3><ul class="lista">${e.itens.map(q => `<li><span class="tag ${q.v === true ? 'g' : q.v === false ? 'r' : ''}">${q.v === true ? 'Sim' : q.v === false ? 'Não' : q.manual ? 'Conferir' : 'Falta saber'}</span><div class="txt"><b>${esc(q.texto)}</b>${q.peso === 'importante' ? ' <span class="nota">(ajuda, não elimina)</span>' : ''}${cj(q)}<div class="nota">Se faltar: ${esc(q.seNao)}</div>${q.base ? `<div class="nota">${esc(q.base)}</div>` : ''}</div></li>`).join('')}</ul>`,
    pedir: () => `<dl style="grid-template-columns:1fr"><div><dt>Como pedir</dt><dd>${esc(b.comoPedir)}</dd></div><div><dt>Quanto paga</dt><dd>${esc(b.valor)}</dd></div><div><dt>Por quanto tempo</dt><dd>${esc(b.duracao)}</dd></div></dl><h3>O que recomendo para reforçar</h3>${lista(b.reforcam.map(esc))}`,
    risco: () => `<h3>Por que o INSS costuma negar</h3><ul class="lista">${b.negativas.map(x => `<li><div class="txt"><b>${esc(x.motivo)}</b><div>${esc(x.comoEvitar)}</div></div></li>`).join('')}</ul><h3>Situações que aparecem</h3><ul class="lista">${b.cenarios.map(x => `<li><div class="txt"><b>${esc(x.situacao)}</b><div>${esc(x.oQueFazer)}</div></div></li>`).join('')}</ul>`,
    duv: () => `${b.duvidas.map(x => `<details class="faq"><summary>${esc(x.p)}</summary><p>${esc(x.r)}${cj(x)}</p>${x.base ? `<p class="nota">${esc(x.base)}</p>` : ''}</details>`).join('')}<h3>Fontes</h3>${lista(b.fontes.map(x => `<a href="${esc(/^https?:/.test(x.url) ? x.url : '#')}" target="_blank" rel="noopener">${esc(x.titulo)}</a>${x.oficial ? '' : ' (não oficial)'}`))}`,
  };
  return { titulo: esc(b.nome), sub: b.areaNome, vivo: true, abas: Object.entries({ docs: 'Documentos', req: 'Requisitos', pedir: 'Como pedir', risco: 'Negativas e casos', duv: 'Dúvidas e fontes' }).map(([k, n]) => `<button type="button" data-a="aba" data-id="${k}" aria-pressed="${k === aba}">${n}</button>`).join(''), corpo: corpo[aba](), pe: `<button class="bt forte" type="button" data-a="casorep" data-id="${esc(id)}">Abrir caso</button><button class="bt" type="button" data-a="perguntar" data-id="${esc(b.area)}">Perguntar ao especialista</button>` };
};
const docsDoRep = (b, marc = {}) => b.documentos.map(d => ({ t: d.nome, ok: marc[d.id] !== undefined, link: '', rid: d.id, vi: marc[d.id] ?? -1 }));
const marcDoCaso = c => Object.fromEntries((c.docs || []).filter(d => d.rid && d.ok).map(d => [d.rid, d.vi ?? -1]));
async function marcar(alvo, did, valor) {
  const [tipo, id] = [alvo.slice(0, alvo.indexOf(':')), alvo.slice(alvo.indexOf(':') + 1)], b = tipo === 'sim' ? BEN.get(id) : repDe(S.um('casos', id));
  const v = valor === false ? undefined : valor === true || valor === '' ? -1 : +valor;
  if (tipo === 'sim') { const m = { ...(V.sim[id] || {}) }; if (v === undefined) delete m[did]; else m[did] = v; V.sim[id] = m; desenhar(); return; }
  const l = [...(S.um('casos', id).docs || [])], i = l.findIndex(d => d.rid === did), d = b.documentos.find(x => x.id === did); if (i < 0) l.push({ t: d.nome, link: '', rid: did }); const k = i < 0 ? l.length - 1 : i; l[k] = { ...l[k], ok: v !== undefined, vi: v ?? -1, st: v !== undefined ? 'certo' : '' }; await S.patch('casos', id, { docs: l });
}

// Especialistas: respondem com o repertório da área (e busca na web, quando existir).
const CHAT = {}; let chatCtl = null;
T.especialistas = () => {
  const a = REPA.find(x => x.area === V.eArea) || REPA[0]; if (!a) return '<p class="vazio">Repertório não carregado.</p>'; const c = CHAT[a.area] || [];
  return `<div class="cab"><h1>Especialistas</h1>${c.length ? '<button class="bt" data-a="chatlimpa">Nova conversa</button>' : ''}</div><div class="chips" role="group" aria-label="Especialistas">${REPA.map(x => `<button type="button" data-a="esparea" data-id="${esc(x.area)}" aria-pressed="${x.area === a.area}">${esc(curto(x))}</button>`).join('')}</div>
  <div class="chat">${c.length ? c.map(m => `<div class="msg ${m.role === 'user' ? 'eu' : ''}"><div class="pre">${esc(m.content)}</div>${m.fontes?.length ? `<p class="nota">Fontes: ${m.fontes.filter(f => /^https?:/.test(f.url)).map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.title || f.url)}</a>`).join(', ')}</p>` : ''}</div>`).join('') : `<p class="vazio">Pergunte sobre ${esc(a.beneficios.map(b => b.nome).slice(0, 6).join(', '))}. A resposta parte do repertório estudado em ${br(a.verificadoEm)}.</p>`}</div>
  ${S.modo === 'local' ? '<p class="vazio">As respostas dos especialistas só funcionam com o sistema aberto no Claude. O repertório completo está em Blocos.</p>' : `<div class="pergunta"><label class="vh" for="esp-q">Sua pergunta</label><textarea id="esp-q" rows="2" placeholder="Escreva a dúvida sem nome nem CPF do cliente"></textarea>${chatCtl ? '<button class="bt" data-a="chatpara">Parar</button>' : '<button class="bt forte" data-a="chat">Perguntar</button>'}</div><p class="nota">Usa o seu limite do Claude. O especialista pode errar: confira prazos e valores na norma antes de protocolar.</p>`}`;
};
// Escolhe o que mandar: os benefícios mais ligados à pergunta, até caber.
function contexto(a, q) {
  const ps = norm(q).split(/\W+/).filter(p => p.length > 3), l = a.beneficios.map(b => { const t = norm(JSON.stringify(b)); return [b, ps.reduce((n, p) => n + (norm(b.nome).includes(p) ? 20 : 0) + Math.min(5, t.split(p).length - 1), 0)]; }).sort((x, y) => y[1] - x[1]);
  let s = `Parâmetros: ${JSON.stringify(window.REP.parametros)}\nBenefícios da área: ${a.beneficios.map(b => b.nome).join('; ')}\n`; for (const [{ areaNome, ...b }] of l) { const j = JSON.stringify(b) + '\n'; if (new Blob([s + j]).size < 170000) s += j; } return s;
}
async function perguntar(q) {
  const a = REPA.find(x => x.area === V.eArea) || REPA[0], c = CHAT[a.area] ||= [], sm = await window.claude?.use?.('sample').catch(() => null); if (!sm) throw new Error('Os especialistas não estão disponíveis nesta visualização.');
  const web = !!(await sm.limits().catch(() => null))?.webSearch, antes = c.slice(-8).map(({ role, content }) => ({ role, content })), rsp = { role: 'assistant', content: 'Pensando…' }; c.push({ role: 'user', content: q }, rsp); const ctl = chatCtl = new AbortController(); desenhar();
  const regras = `Você é especialista em "${a.titulo}", só na via administrativa do INSS, e responde a quem protocola pedidos. Hoje é ${br(hoje())}. Use primeiro o REPERTÓRIO abaixo. Itens com confianca "conferir" devem ser apresentados como não confirmados. Se o repertório não cobrir a pergunta, ${web ? 'pesquise na web em fontes oficiais (Planalto, gov.br/inss)' : 'diga isso e só responda o que souber com segurança, avisando que falta conferir'}. Nunca invente artigo, valor ou prazo. Responda em português simples, direto, sem markdown, primeiro a resposta e depois documentos, base legal e próximos passos quando couber. Se faltar informação da pessoa, faça no máximo 3 perguntas.\n\nREPERTÓRIO:\n${contexto(a, antes.map(m => m.content).join(' ') + ' ' + q)}`;
  let ult = 0;
  try { const o = { cache: false, signal: ctl.signal, onText: ({ text }) => { rsp.content = text; if (Date.now() - ult > 250) { ult = Date.now(); desenhar(); } } }; if (web) o.webSearch = true; const r = await sm([{ role: 'user', content: regras }, ...antes, { role: 'user', content: q }], o); rsp.content = r.text + (r.truncated ? '\n\n(A resposta foi cortada. Pergunte por partes.)' : ''); rsp.fontes = r.sources; }
  catch (e) { if (e?.text) rsp.content = e.text + '\n\n(Resposta interrompida.)'; else c.splice(c.indexOf(rsp) - 1, 2); if (e?.code !== 'cancelled') throw new Error({ rate_limited: 'Limite de uso atingido. Tente mais tarde.', not_granted: 'O uso do Claude não foi autorizado nesta página.', session_expired: 'Entre de novo na sua conta do Claude.' }[e?.code] || 'O especialista não conseguiu responder. Tente de novo.'); }
  finally { chatCtl = null; desenhar(); }
}
function formularioHtml(f) {
  const qs = f.perguntas.map(k => PERG.get(k)).filter(Boolean), cx = '☐';
  return `<h1>${esc(f.nome)}</h1><p>Nome: ______________________________________________ Data: ____/____/______</p><p>Telefone: ______________________ CPF: ______________________</p>${REPF.secoes.map(s => { const l = qs.filter(q => q.secao === s.id); return l.length ? `<h2>${esc(s.titulo)}</h2>${l.map(q => `<p><b>${esc(q.texto)}</b><br>${q.tipo === 'sim_nao' ? `${cx} Sim   ${cx} Não   ${cx} Não sei` : q.tipo === 'opcao' ? q.opcoes.map(o => `${cx} ${esc(o[1])}`).join('   ') : '______________________________'}</p>`).join('')}` : ''; }).join('')}`;
}
Object.assign(A, {
  bloco: id => { V.dq = V.bq && acharBlocos(V.bq).find(x => x.b.id === id)?.docs.length ? V.bq : ''; abrir('bloco', { id }); },
  resp: (id, k) => { const v = JSON.parse(id), r = { ...V.pR }; if (r[k] === v) delete r[k]; else r[k] = v; V.pR = r; desenhar(); },
  psec: id => { V.pSec = id; desenhar(); document.querySelector('.p-perg')?.scrollIntoView({ block: 'start' }); }, publico: id => { V.pForm = V.pForm === 'pub:' + id ? 'rapido' : 'pub:' + id; V.pSec = ''; desenhar(); }, abrearea: id => { V.bAberta = V.bAberta === id ? '' : id; desenhar(); }, buscadoc: q => { V.bq = q; V.bArea = ''; if (rota() === 'blocos') desenhar(); else location.hash = 'blocos'; },
  atalho: i => { const a = REPF.atalhos[i].r, r = { ...V.pR }, on = Object.entries(a).every(([k, v]) => r[k] === v); for (const k in a) if (on) delete r[k]; else r[k] = a[k]; V.pR = r; desenhar(); },
  pertodos: () => { V.pTodos = '1'; desenhar(); }, perfilnovo: () => { const a = Object.fromEntries(['pR', 'pCont', 'sim', 'pForm', 'pSec'].map(k => [k, V[k]])), tinha = temResposta(V.pR) || Object.keys(V.sim).length; novoAtendimento(); desenhar(); if (tinha) toast('Atendimento novo, em branco.', () => { Object.assign(V, a); desenhar(); }); },
  perfilsalva: async () => { if (V.pCont) { await S.patch('contatos', V.pCont, { perfil: V.pR, perfilEm: hoje() }); toast('Respostas salvas no cadastro.'); } else abrir('perfilnovo'); },
  formword: async () => { const f = (V.pForm === 'rapido' ? null : formAtual()) || REPF.formularios.find(x => x.id === 'completo'); if (await baixar(`${f.nome}.docx`.replace(/[\\/:*?"<>|]/g, '-'), await paraDocx(formularioHtml(f)))) toast('Formulário pronto.'); },
  casorep: id => trocar('caso-form', { clienteId: V.pCont, servico: 'rep:' + id, atd: true }),
  perguntar: a => { V.eArea = a; pilha = []; sujo = false; reabrir(); location.hash = 'especialistas'; }, esparea: id => { V.eArea = id; desenhar(); }, chatlimpa: () => { chatCtl?.abort(); delete CHAT[V.eArea]; desenhar(); }, chatpara: () => chatCtl?.abort(),
  chat: async () => { const t = $('#esp-q'), q = t.value.trim(); if (!q) return t.focus(); if (chatCtl) return; t.value = ''; await perguntar(q); },
});
D.perfilnovo = () => ({ titulo: 'Salvar respostas', corpo: campos(F('id', 'Cliente já cadastrado', 'select', '', { op: opContatos(), vazio: 'Cadastrar novo', w: 'i' }) + F('nome', 'Nome do novo cliente', 'text', '', { w: 'i' }) + F('telefone', 'Telefone', 'tel') + F('origem', 'Como chegou', 'select', '', { op: cfg().origens, vazio: 'Escolha' })), pe: peSalvar(), async salvar(v) { const o = { perfil: V.pR, perfilEm: hoje() }; if (v.id) { await S.patch('contatos', v.id, o); V.pCont = v.id; } else { if (!v.nome.trim()) throw new Error('Escolha um cliente ou escreva o nome.'); V.pCont = (await S.put('contatos', { nome: v.nome.trim(), telefone: v.telefone, origem: v.origem, tipo: 'Cliente', criado: hoje(), ...o })).id; } } });
document.addEventListener('change', ev => {
  const x = ev.target;
  if (x.dataset.p) { const q = PERG.get(x.dataset.p), r = { ...V.pR }; if (q.tipo === 'numero' && x.value !== '' && (!/\d/.test(x.value) || /-/.test(x.value) || (/^idade/.test(q.id) && numero(x.value) > 120))) { x.value = String(r[q.id] ?? '').replace('.', ','); return toast('Confira este número.', null, true); } if (x.value === '') delete r[q.id]; else r[q.id] = q.tipo === 'numero' ? numero(x.value) : q.tipo === 'opcao' ? q.opcoes.find(o => String(o[0]) === x.value)?.[0] : x.value; V.pR = r; desenhar(); }
  else if (x.dataset.m) marcar(x.dataset.m, x.dataset.d, x.type === 'checkbox' ? x.checked : x.value).catch(falha);
  else if (x.dataset.f === 'pCont') { ev.stopPropagation(); trocarCliente(x.value); desenhar(); }
}, true);
