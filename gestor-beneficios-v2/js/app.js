// Navegação, painel lateral, ações e atalhos.
const MENU = [['painel', 'Meu dia'], ['crm', 'CRM'], ['casos', 'Casos'], ['contatos', 'Contatos'], ['perfil', 'Quem se encaixa'], ['formularios', 'Formulários'], ['blocos', 'Blocos'], ['prazos', 'Prazos do INSS'], ['tarefas', 'Tarefas'], ['agenda', 'Agenda'], ['modelos', 'Modelos'], ['especialistas', 'Especialistas'], ['financeiro', 'Financeiro'], ['gestao', 'Relatórios'], ['config', 'Configurações']];
const ICONE = {
  painel:'<path d="M4 5h7v6H4zM13 5h7v14h-7zM4 13h7v6H4z"/>',
  agenda:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  tarefas:'<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6.5h9M11 12.5h9M11 18.5h9"/>',
  prazos:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  crm:'<path d="M4 4h4.5v16H4zM10 4h4.5v10H10zM16 4h4v13h-4z"/>',
  casos:'<path d="M3.5 6.5h6l2 2.5h9v10.5h-17z"/>',
  contatos:'<circle cx="12" cy="8" r="3.700"/><path d="M4.5 20c.8-4 3.700-6 7.5-6s6.700 2 7.5 6"/>',
  perfil:'<circle cx="9" cy="8" r="3.5"/><path d="M3 19c.6-3.5 2.800-5.300 6-5.300M13 16.5l2.5 2.5L21 13"/>',
  blocos:'<path d="M7 3.5h7l4 4V20.5H7zM14 3.5v4h4M10 12h5M10 16h5"/>',
  especialistas:'<path d="M4 5h16v11h-8l-4.5 4v-4H4zM8 9h8M8 12h5"/>',
  formularios:'<path d="M5 3.5h14v17H5zM8.5 8h1M12 8h4M8.5 12h1M12 12h4M8.5 16h1M12 16h4"/>',
  modelos:'<path d="M5 3.5h10v13H5zM9 20.5h10v-13M8 8h4M8 11h4"/>',
  financeiro:'<path d="M3.5 7h17v11h-17z"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6.5 10v5M17.5 10v5"/>',
  gestao:'<path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/>',
  config:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
const GRUPOS = [['Hoje', ['painel', 'prazos', 'agenda', 'tarefas']], ['Clientes', ['perfil', 'formularios', 'crm', 'casos', 'contatos']], ['Benefícios', ['blocos', 'especialistas', 'modelos']], ['Escritório', ['financeiro', 'gestao', 'config']]], FIXOS = ['painel', 'perfil', 'casos', 'prazos'];
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const dlg = $('#painel-lateral'); let pilha = [], sujo = false, salvando = false, arrastando = false, pendente = false, relogioToast;
const rota = () => { const h = location.hash.slice(1); return T[h] ? h : 'painel'; };

const DESFEITOS = [];
function toast(msg, desfazer, erro, rotulo = 'Desfazer') {
  if (desfazer && /^(Apagad|Documento apag|Andamento apag)/.test(msg)) { const f = desfazer, r = { msg, f, h: agora().slice(11) }; DESFEITOS.unshift(r); DESFEITOS.length = Math.min(20, DESFEITOS.length); desfazer = async () => { const i = DESFEITOS.indexOf(r); if (i >= 0) DESFEITOS.splice(i, 1); await f(); }; }
  const el = $('#toast'); (dlg.open ? dlg : document.body).append(el);
  el.className = erro ? 'erro' : ''; el.innerHTML = `<span>${esc(msg)}</span>${desfazer ? `<button type="button">${esc(rotulo)}</button>` : ''}`; el.hidden = false;
  if (desfazer) el.querySelector('button').onclick = () => { el.hidden = true; Promise.resolve(desfazer()).catch(falha); };
  clearTimeout(relogioToast); relogioToast = setTimeout(() => el.hidden = true, desfazer || erro ? 8000 : 4000);
}
const falha = er => {
  console.error(er); const x = er?.campo && dlg.querySelector(`[name="${er.campo}"]`); if (!x) return toast(er?.message || 'Algo deu errado.', null, true);
  tiraErro(x); const m = document.createElement('small'); m.className = 'erro-campo'; m.id = x.id + '-erro'; m.textContent = er.message; x.after(m); x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', m.id); x.focus();
};
const tiraErro = x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); document.getElementById(x.id + '-erro')?.remove(); };

// Redesenha sem perder foco, cursor, rolagem nem texto digitado.
function pintar(el, html) {
  if (el._h === html) return; const at = document.activeElement, dentro = el !== at && el.contains(at), id = dentro ? at.id : '', ach = dentro && !id && at.dataset.a ? `[data-a="${at.dataset.a}"]${['id', 'k'].map(k => at.dataset[k] !== undefined ? `[data-${k}="${CSS.escape(at.dataset[k])}"]` : '').join('')}` : '', sel = id && 'selectionStart' in at ? (() => { try { return [at.selectionStart, at.selectionEnd]; } catch { } })() : null;
  const rol = [...el.querySelectorAll('.quadro,.fases,.rol')].map(x => x.scrollLeft), y = el.scrollTop, val = id && 'value' in at ? at.value : null;
  el.innerHTML = html; el._h = html; el.scrollTop = y; [...el.querySelectorAll('.quadro,.fases,.rol')].forEach((x, i) => x.scrollLeft = rol[i] || 0);
  const nv = id ? document.getElementById(id) : ach && el.querySelector(ach); if (nv) { nv.focus({ preventScroll: true }); if (val !== null && nv.type === 'search') nv.value = val; if (sel?.[0] != null) try { nv.setSelectionRange(...sel); } catch { } }
}
// Redesenhar no meio de um toque apagaria o botão antes do clique valer: espera o clique terminar.
let toque = false, depois = 0;
document.addEventListener('mousedown', ev => { toque = !!ev.target.closest?.('button,label,a,input[type=checkbox]'); }, true);
document.addEventListener('click', () => { toque = false; if (depois) { clearTimeout(depois); depois = setTimeout(() => { depois = 0; desenhar(); }); } }, true);
document.addEventListener('mouseup', () => setTimeout(() => { if (toque) { toque = false; if (depois) { clearTimeout(depois); depois = 0; desenhar(); } } }), true);
function desenhar() {
  if (arrastando) { pendente = true; return; } if (toque) { clearTimeout(depois); depois = setTimeout(() => { toque = false; desenhar(); }, 350); return; }
  guardarRascunho();
  const r = rota(), atr = pendentes().filter(x => x.resp === euId() && situacao(x) === 'atrasada').length, fat = pendentes().filter(x => x.fatal && entre(hoje(), x.fatal) <= 5).length;
  document.title = `${Object.fromEntries(MENU)[r]} | Gestor de Benefícios`;
  const nome = Object.fromEntries(MENU), cel = { painel: 'Meu dia', perfil: 'Triagem', casos: 'Casos', prazos: 'INSS' }, sel = (k, n) => `<a href="#${k}"${FIXOS.includes(k) ? ' data-fixo' : ''}${k === r ? ' aria-current="page"' : ''}>${svg(ICONE[k])}<span>${n}</span>${k === 'painel' && atr ? `<b title="Atrasadas">${atr}</b>` : k === 'prazos' && fat ? `<b title="Vencem em até 5 dias">${fat}</b>` : ''}</a>`, pq = innerWidth <= 860, ab = document.body.classList.contains('menu-aberto');
  pintar($('#nav'), GRUPOS.map(([g, l]) => `<div class="grupo">${g}</div>${l.map(k => sel(k, pq && cel[k] || nome[k])).join('')}`).join('') + `<button type="button" class="mais" id="nav-mais" data-a="menumais" aria-expanded="${ab}">${svg(ab ? '<path d="M6 6l12 12M18 6 6 18"/>' : '<path d="M4 7h16M4 12h16M4 17h16"/>')}<span>${ab ? 'Fechar' : 'Mais'}</span></button>`);
  pintar($('#eu'), opts(cfg().usuarios, euId())); $('.quem').hidden = cfg().usuarios.length < 2;
  pintar($('#tela'), !S.prontos && !COLS.some(c => S.d[c].size) ? `<p class="vazio">${S.erro ? 'Seus dados não puderam ser abertos agora.' : 'Carregando seus dados…'}</p>` : T[r]());
  const topo = pilha.at(-1); if (topo && !sujo && !salvando) { const d = D[topo.n](topo.a); if (d.vivo) mostrar(d); }
}
const avisar = t => { const el = $('#aviso'); el.textContent = t; el.hidden = !t; };

function mostrar(d) {
  const html = `<form id="pl-form" novalidate><div class="pl-cab"><h2 id="pl-titulo">${d.sub !== undefined ? d.titulo : esc(d.titulo)}${d.sub ? `<div class="nota" style="font-weight:500">${esc(d.sub)}</div>` : ''}</h2><button class="bt peq" type="button" data-a="fechar">${pilha.length > 1 ? 'Voltar' : 'Fechar'}</button></div>${d.abas ? `<div class="abas" role="group">${d.abas}</div>` : ''}<div class="pl-corpo">${d.corpo}</div>${d.pe ? `<div class="pl-pe">${d.pe}</div>` : ''}</form>`;
  const y = dlg.querySelector('.pl-corpo')?.scrollTop, ax = dlg.querySelector('.abas')?.scrollLeft, mesmo = dlg._t === JSON.stringify(pilha.at(-1)), tst = $('#toast'); if (dlg.contains(tst)) document.body.append(tst);
  if (mesmo) pintar(dlg, html); else { dlg.innerHTML = html; dlg._h = html; } if (!dlg.contains(tst)) dlg.append(tst);
  if (mesmo && y) dlg.querySelector('.pl-corpo').scrollTop = y; if (ax) { const b = dlg.querySelector('.abas'); if (b) b.scrollLeft = ax; }
  dlg._t = JSON.stringify(pilha.at(-1)); if (!dlg.open) dlg.showModal();
}
function reabrir(vals) {
  const t = pilha.at(-1); sujo = false; if (!t) { const tst = $('#toast'); if (dlg.contains(tst)) document.body.append(tst); dlg._t = dlg._h = null; if (dlg.open) dlg.close(); desenhar(); return; }
  mostrar(D[t.n](t.a)); if (vals) { por(vals); sujo = true; }
}
const ler = () => Object.fromEntries([...dlg.querySelectorAll('[name]')].map(x => [x.name, x.type === 'checkbox' ? x.checked : x.value]));
const por = v => { for (const x of dlg.querySelectorAll('[name]')) if (x.name in v) x.type === 'checkbox' ? x.checked = v[x.name] : x.value = v[x.name]; if (v._ed && $('#editor')) $('#editor').innerHTML = limpar(v._ed); };
const estado = () => ({ ...ler(), ...($('#editor') ? { _ed: $('#editor').innerHTML } : {}) });
// Ao abrir outra ficha por cima, o que foi digitado na de baixo fica guardado.
function abrir(n, a = {}) { const t = pilha.at(-1); if (t && sujo) t.v = estado(); pilha.push({ n, a }); reabrir(); dlg.querySelector('.pl-corpo').scrollTop = 0; }
function trocar(n, a = {}) { pilha.pop(); abrir(n, a); }
function fechar() { pilha.pop(); const t = pilha.at(-1), v = t?.v; if (t) delete t.v; reabrir(v); }
let querFechar = 0;
function tentarFechar() { if (sujo && Date.now() - querFechar > 6000) { querFechar = Date.now(); toast('Há mudanças não salvas. Feche de novo para descartar.'); return; } querFechar = 0; fechar(); }
dlg.addEventListener('cancel', ev => { ev.preventDefault(); tentarFechar(); });

dlg.addEventListener('submit', async ev => {
  ev.preventDefault(); if (salvando) return; const t = pilha.at(-1), d = D[t.n](t.a), f = ev.target; if (!d.salvar) return;
  const ruim = [...f.elements].find(x => !x.checkValidity()); if (ruim) { falha(erroCampo(ruim.name, ruim.validity.valueMissing ? 'Este campo é obrigatório.' : 'Confira este campo.')); return; }
  const b = f.querySelector('[type=submit]'); salvando = true; b.disabled = true; $('#toast').hidden = true;
  f.querySelectorAll('[aria-invalid]').forEach(tiraErro);
  try { const v = ler(); delete v.undefined; const depois = await d.salvar(v); sujo = false; salvando = false; if (typeof depois === 'function') depois(); else fechar(); if ($('#toast').hidden) toast('Salvo.'); }
  catch (er) { falha(er); } finally { salvando = false; b.disabled = false; }
});
dlg.addEventListener('input', ev => { if (ev.target.getAttribute('aria-invalid')) tiraErro(ev.target); if (ev.target.dataset.filtra) return filtrarLista(ev.target); const kf = ev.target.dataset.f; if (kf) { V[kf] = ev.target.value; desenhar(); return; } if (ev.target.name || ev.target.id === 'editor') sujo = true; if (ev.target.dataset.calc) { const n = (+$('#c-calcMin').value || 0) * +$('#c-calcDif').value; if (n) $('#c-pontos').value = Math.round(n); } });
dlg.addEventListener('change', async ev => {
  const x = ev.target, t = pilha.at(-1);
  if (x.dataset.refaz === 'mov') refazMov(x.value);
  else if (x.dataset.refaz === 'zap') { t.a = { ...t.a, modelo: x.value }; reabrir(); }
  else if (x.name === 'clienteId' && $('#novo-cli')) $('#novo-cli').hidden = !!x.value;
  else if (x.dataset.refaz === 'gerar') { t.a = { ...t.a, caso: x.value }; reabrir(); }
  else if (x.dataset.prazo && x.value && $('#c-quando')) $('#c-quando').value = maisDias(x.value, +x.dataset.prazo);
  else if (x.name === 'casoId' && t.n === 'mov') { if (!t.a.id) { t.a.id = x.value; t.a.tipo = undefined; const v = ler(); reabrir(); por({ txt: v.txt, d: v.d }); sujo = true; return; } const c = S.um('casos', x.value); if (c) por({ protocolo: c.protocolo || '', der: c.der || hoje(), nb: c.nb || '', rmi: c.rmi ? String(c.rmi).replace('.', ',') : '', resp: c.responsavel }); }
  else if (x.dataset.tipo) $('#c-pontos').value = cfg().tipos.find(z => z.id === x.value)?.pontos ?? 0;
  else if (x.dataset.etapa) { try { await mover(x.dataset.etapa, x.value); } catch (er) { falha(er); dlg._h = null; reabrir(); } }
  else if (x.dataset.doc !== undefined) { const c = S.um('casos', x.dataset.id), l = c.docs.map((d, i) => i === +x.dataset.doc ? { ...d, ok: x.checked, st: x.checked ? 'certo' : '' } : d); S.patch('casos', c.id, { docs: l }).catch(falha); }
  else if (x.id === 'ins-campo' && x.value) { inserir(`{{${x.value}}}`); x.value = ''; }
});
// Filtra uma lista de escolha longa conforme se digita.
function filtrarLista(x) { const s = document.getElementById(x.dataset.filtra), todas = s._todas ||= [...s.options], q = x.value, pn = todas.filter(o => o.value && achou(q, o.text)).sort((a, b) => a.text.length - b.text.length), l = pn.length ? pn : todas.filter(o => o.value && achou(q, o.text, BEN.get(o.value.slice(4))?.resumo)); s.replaceChildren(...(q.trim() ? (l.length ? l : [todas[0]]) : todas)); if (q.trim() && l.length) s.value = l[0].value; sujo = true; }
// Editor de modelos
let faixa = null;
document.addEventListener('selectionchange', () => { const s = getSelection(), ed = $('#editor'); if (ed && s.rangeCount && ed.contains(s.anchorNode)) faixa = s.getRangeAt(0).cloneRange(); });
function focarEditor() { const ed = $('#editor'), s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode)) faixa = s.getRangeAt(0).cloneRange(); ed.focus(); if (faixa && ed.contains(faixa.startContainer)) { s.removeAllRanges(); s.addRange(faixa); } else { s.selectAllChildren(ed); s.collapseToEnd(); } }
function inserir(txt) { focarEditor(); document.execCommand('insertText', false, txt); sujo = true; }
dlg.addEventListener('mousedown', ev => { if (ev.target.closest('[data-cmd]')) ev.preventDefault(); });
dlg.addEventListener('paste', ev => { if (!ev.target.closest('#editor')) return; const h = ev.clipboardData.getData('text/html'); if (!h) return; ev.preventDefault(); document.execCommand('insertHTML', false, limpar(h)); });
function comando(c) {
  focarEditor(); const [a, b] = c.split(':'); sujo = true;
  if (a !== 'al') return document.execCommand(a, false, b || null);
  const ed = $('#editor'), s = getSelection(), r = s.getRangeAt(0); let bl = [...ed.querySelectorAll('p,h1,h2,h3,li,div,td')].filter(x => r.intersectsNode(x) && !x.querySelector('p,h1,h2,h3,li,div'));
  if (!bl.length) { document.execCommand('formatBlock', false, 'P'); bl = [...ed.querySelectorAll('p')].filter(x => getSelection().getRangeAt(0).intersectsNode(x)); } bl.forEach(x => x.setAttribute('align', b));
}

async function mover(id, etapa) {
  const r = await moverCaso(id, etapa); if (!r) return;
  toast(`${cliente(r.antes)} foi para ${etapaDe(etapa).nome}.${r.criadas.length ? ` ${r.criadas.length} tarefas criadas.` : ''}`, async () => { await S.put('casos', r.antes); for (const t of r.criadas) await S.del('tarefas', t.id); });
}
async function concluir(id, st) {
  const x = S.um('tarefas', id); if (!x) return; const n = st || (x.status === 'feita' ? 'afazer' : 'feita'); if (n === x.status) return;
  await S.patch('tarefas', id, { status: n, feitaEm: n === 'feita' ? agora() : '' }); if (n === 'feita') toast(`Feita: ${x.titulo}${x.pontos ? `, ${x.pontos} pontos` : ''}.`, () => S.put('tarefas', x));
}
const novo = { rapido: () => ['rapido', {}], contato: () => ['contato', {}], caso: () => ['caso-form', {}], tarefa: () => ['tarefa', {}], mov: () => ['mov', {}], receita: () => ['lanc', { tipo: 'receita' }], despesa: () => ['lanc', { tipo: 'despesa' }], modelo: () => ['modelo', {}] };
const PLANILHAS = {
  casos: () => [['Cliente', 'CPF', 'Pedido', 'Fase', 'Etapa', 'Protocolo', 'NB', 'DER', 'Responsável', 'Valor', 'Fechamento', 'Resultado', 'Data do resultado'], filtraCasos().map(c => [cliente(c), cpfFmt(S.um('contatos', c.clienteId)?.cpf), servico(c.servico), FASES.find(f => f.id === faseDe(c))?.nome, etapaDe(c.etapa).nome, c.protocolo, c.nb, br(c.der), usuario(c.responsavel), String(c.honorarios || '').replace('.', ','), br(c.fechamento), c.resultado, br(c.resultadoData)])],
  contatos: () => [['Nome', 'CPF', 'Nascimento', 'Telefone', 'E-mail', 'Cidade', 'UF', 'Profissão', 'Origem'], S.lista('contatos').map(p => [p.nome, cpfFmt(p.cpf), br(p.nascimento), p.telefone, p.email, p.cidade, p.uf, p.profissao, p.origem])],
  tarefas: () => [['Tarefa', 'Cliente', 'Responsável', 'Data', 'Prazo fatal', 'Situação', 'Feita em', 'Pontos'], S.lista('tarefas').map(x => [x.titulo, x.casoId ? cliente(S.um('casos', x.casoId)) : '', usuario(x.resp), br(x.data), br(x.fatal), { feita: 'Feita', atrasada: 'Atrasada', hoje: 'Para hoje', futura: 'Aberta', semdata: 'Aberta' }[situacao(x)], br(x.feitaEm), x.pontos])],
  financeiro: () => [['Tipo', 'Descrição', 'Cliente', 'Categoria', 'Vencimento', 'Pago em', 'Valor'], S.lista('lancamentos').filter(x => mesDe(x.pago || x.venc) === (V.fMes || mesDe(hoje()))).map(x => [x.tipo, x.desc, x.casoId ? cliente(S.um('casos', x.casoId)) : '', x.categoria, br(x.venc), br(x.pago), String(x.valor).replace('.', ',')])],
  equipe: () => { const i = V.gIni || mesDe(hoje()) + '-01', f = V.gFim || hoje(); return [['Pessoa', 'Tarefas feitas', 'Pontos', 'Atrasadas agora'], cfg().usuarios.map(u => { const t = S.lista('tarefas').filter(x => x.resp === u.id), d = t.filter(x => x.status === 'feita' && x.feitaEm.slice(0, 10) >= i && x.feitaEm.slice(0, 10) <= f); return [u.nome, d.length, soma(d, x => x.pontos), t.filter(x => situacao(x) === 'atrasada').length]; })]; },
};
const A = {
  adicionar: () => abrir('adicionar'), troca: id => trocar(...novo[id]()), 'troca-contato': () => trocar('contato'), novo: id => abrir(...novo[id]()), fechar: tentarFechar,
  caso: id => abrir('caso', { id }), contato: id => id && abrir('contato', { id }), tarefa: id => abrir('tarefa', { id }), lanc: id => abrir('lanc', { id }), modelo: id => abrir('modelo', { id }),
  editacaso: id => abrir('caso-form', { id }), novocaso: id => abrir('caso-form', { clienteId: id }), tarefacaso: id => abrir('tarefa', { casoId: id }), lanccaso: (id, k) => abrir('lanc', { casoId: id, tipo: k }), mover: id => abrir('mover', { id }), mov: id => abrir('mov', { id }), fluxo: id => abrir('fluxo', { id }), doc: (id, k) => abrir('doc', { caso: k, i: id === '' ? '' : +id }), gerar: id => abrir('gerar', { id }), gerarcaso: (id, k) => abrir('gerar', { id, caso: k }), empresa: () => abrir('empresa'), listas: () => abrir('listas'), cfg: (id, k) => abrir('cfg', { k, id }), novodia: d => abrir('tarefa', { data: d }),
  verperfil: id => { trocarCliente(id, true); pilha = []; sujo = false; reabrir(); location.hash = 'perfil'; }, aba: id => { pilha.at(-1).a.aba = id; reabrir(); dlg.querySelector('.pl-corpo').scrollTop = 0; }, cfgaba: id => { V.cfgAba = id; desenhar(); }, fase: id => { V.fase = id; desenhar(); }, mais: id => { V['lim' + id] = (V['lim' + id] || LOTE) + LOTE; desenhar(); },
  semana: d => { V.aModo = 'semana'; V.aDia = d; desenhar(); },
  agenda: n => { n = +n; if (!n) V.aMes = V.aDia = ''; else if (V.aModo === 'semana') { V.aDia = maisDias(V.aDia || hoje(), 7 * n); V.aMes = mesDe(V.aDia); } else V.aMes = maisMeses(V.aMes || mesDe(hoje()), n); desenhar(); }, fmes: n => { V.fMes = maisMeses(V.fMes || mesDe(hoje()), +n); desenhar(); },
  concluir: id => concluir(id),
  conferido: async id => { await S.patch('casos', id, { consultado: hoje() }); toast('Verificação de hoje anotada.'); },
  quitar: async id => { const x = S.um('lancamentos', id); await S.patch('lancamentos', id, { pago: hoje() }); toast(`${x.tipo === 'receita' ? 'Recebido' : 'Pago'}: ${reais(x.valor)}.`, () => S.put('lancamentos', x)); },
  tiramov: async (id, k) => { const c = S.um('casos', k), a = c.andamentos; await S.patch('casos', k, { andamentos: a.filter(x => x.id !== id) }); toast('Andamento apagado.', () => S.patch('casos', k, { andamentos: a })); },
  tiradoc: async (id, k) => { const a = S.um('casos', k).docs; await S.patch('casos', k, { docs: a.filter((_, i) => i !== +id) }); sujo = false; fechar(); toast('Documento apagado da lista.', () => S.patch('casos', k, { docs: a })); },
  sobe: async i => { const l = [...cfg().etapas]; i = +i; let j = i - 1; while (j >= 0 && l[j].fase !== l[i].fase) j--; if (j < 0) return; [l[i], l[j]] = [l[j], l[i]]; await S.cfgPatch({ etapas: l }); },
  apagar: async (id, k) => {
    if (k.startsWith('cfg-')) { const n = k.slice(4), a = cfg()[n]; if (emUso[n](id)) throw new Error('Este item está em uso. Troque onde ele aparece antes de apagar.'); if (a.length === 1) throw new Error('Precisa sobrar pelo menos um item.'); await S.cfgPatch({ [n]: a.filter(x => x.id !== id) }); sujo = false; fechar(); toast('Apagado.', () => S.cfgPatch({ [n]: a })); return; }
    const x = S.um(k, id), l = []; if (k === 'contatos' && S.lista('casos').some(c => c.clienteId === id)) throw new Error('Este contato tem casos. Apague os casos antes.');
    if (k === 'casos') { if (S.lista('lancamentos').some(z => z.casoId === id)) throw new Error('Este caso tem lançamentos no financeiro. Mova para Arquivo em vez de apagar.'); S.lista('tarefas').filter(z => z.casoId === id).forEach(z => l.push(z)); }
    await S.del(k, id); for (const z of l) await S.del('tarefas', z.id); sujo = false; pilha = pilha.filter(p => p.a.id !== id); reabrir(pilha.at(-1)?.v); toast(`Apagado.${l.length ? ` ${l.length} tarefas foram junto.` : ''}`, async () => { await S.put(k, x); for (const z of l) await S.put('tarefas', z); });
  },
  csv: async id => { const [c, l] = PLANILHAS[id](); if (!l.length) throw new Error('Não há nada para exportar.'); if (await baixar(`${id}-${hoje()}.csv`, csv(c, l))) toast('Planilha pronta.'); },
  docx: async (id, k) => { const h = $('#editor').innerHTML, m = S.um('modelos', id), c = S.um('casos', k); if (await baixar(`${m.nome} - ${cliente(c)}.docx`.replace(/[\\/:*?"<>|]/g, '-'), await paraDocx(h))) { sujo = false; await andar(k, 'obs', `Documento gerado: ${m.nome}`); toast('Documento pronto e anotado no caso.'); } },
  copiar: async () => { const el = $('#editor'); try { await navigator.clipboard.writeText(el.innerText); toast('Texto copiado.'); } catch { getSelection().selectAllChildren(el); toast('Texto selecionado. Use Ctrl+C para copiar.'); } },
  imprimir: () => { const d = document.createElement('div'); d.id = 'impressao'; d.innerHTML = limpar($('#editor').innerHTML); document.body.append(d); print(); d.remove(); },
  backup: async () => { if (await baixar(`backup-gestor-${hoje()}.json`, JSON.stringify({ app: 'gestor-beneficios', versao: 2, em: agora(), dados: Object.fromEntries(COLS.map(c => [c, S.lista(c)])) }, null, 1))) { lembrar('backup', hoje()); if (S.modo === 'local') avisar(''); toast('Backup pronto.'); } },
  exemplo: async () => { toast('Carregando exemplos…'); await exemplos(); toast('Exemplos carregados. Apague em Configurações, Dados e backup.'); },
  apagaex: async () => { for (const c of ['tarefas', 'lancamentos', 'casos', 'contatos', 'modelos']) for (const x of S.lista(c).filter(x => x.ex)) { if (c === 'contatos' && S.lista('casos').some(k => k.clienteId === x.id)) continue; await S.del(c, x.id); } toast('Dados de exemplo apagados.'); },
};
document.addEventListener('click', async ev => {
  const cmd = ev.target.closest('[data-cmd]'); if (cmd) return comando(cmd.dataset.cmd);
  const b = ev.target.closest('[data-a]'); if (!ev.target.closest('#resultados,.busca')) $('#resultados').hidden = true; if (!b || b.disabled) return; ev.preventDefault();
  if (b.closest('#resultados')) { $('#resultados').hidden = true; $('#busca').value = ''; }
  const as = ['apagar', 'quitar', 'enviei', 'rondaok', 'adiar', 'exemplo', 'apagaex', 'docx', 'tiradoc', 'concluir', 'conferido'].includes(b.dataset.a); if (as) b.disabled = true;
  try { await A[b.dataset.a](b.dataset.id, b.dataset.k); } catch (er) { falha(er); } finally { if (as) b.disabled = false; }
});
$('#tela').addEventListener('input', ev => { const k = ev.target.dataset.f; if (k && ev.target.type === 'search') { V[k] = ev.target.value; desenhar(); } });
$('#tela').addEventListener('change', async ev => {
  const x = ev.target; if (x.type === 'date' && x.dataset.f) { if (x.value && x.value < '1950') return; V[x.dataset.f] = x.value; clearTimeout(x._t); x._t = setTimeout(desenhar, 1500); return; } if (x.dataset.f) { V[x.dataset.f] = x.value; desenhar(); return; } const arq = x.files?.[0]; if (!arq) return; x.value = '';
  try {
    if (x.id === 'imp-modelo') { const h = await lerModelo(arq); abrir('modelo', { nome: arq.name.replace(/\.\w+$/, ''), html: h }); sujo = true; }
    if (x.id === 'imp-backup') {
      const j = JSON.parse(await arq.text().catch(() => '')); if (j.app !== 'gestor-beneficios' || !j.dados) throw new Error('Este arquivo não é um backup do Gestor de Benefícios.');
      let n = 0; toast('Restaurando…'); for (const c of COLS) for (const r of j.dados[c] || []) if (r && /^[\w-]{1,80}$/.test(r.id)) { await S.put(c, r); n++; } toast(`${n} registros restaurados. O que já existia e não estava no arquivo foi mantido.`);
    }
  } catch (er) { falha(er instanceof SyntaxError ? new Error('Arquivo de backup inválido.') : er); }
});
$('#eu').addEventListener('change', ev => { lembrar('eu', ev.target.value); desenhar(); });
$('#busca').addEventListener('input', ev => {
  const q = norm(ev.target.value.trim()), dg = digitos(q), el = $('#resultados'); if (q.length < 2) { el.hidden = true; return; } const cab = n => `<div class="cab-res">${n}</div>`, bl = acharBlocos(q);
  const tem = (...v) => achou(q, ...v) || (dg.length > 3 && v.some(x => digitos(x).includes(dg))), it = (a, id, t, n) => `<button data-a="${a}" data-id="${esc(id)}"><b>${esc(t)}</b><div class="nota">${esc(n)}</div></button>`;
  const g = (n, l, k) => l.length ? cab(`${n}${l.length > k ? ` (${k} de ${l.length})` : ''}`) + l.slice(0, k).join('') : '';
  const r = [g('Clientes', S.lista('contatos').filter(p => tem(p.nome, p.cpf, p.telefone)).map(p => it('contato', p.id, p.nome, p.telefone || 'Sem telefone')), 6), g('Casos', S.lista('casos').filter(c => tem(cliente(c), c.protocolo, c.nb, servico(c.servico), c.notas)).map(c => it('caso', c.id, cliente(c), `${servico(c.servico)} · ${etapaDe(c.etapa).nome}`)), 6), g('Tarefas', S.lista('tarefas').filter(x => x.status !== 'feita' && tem(x.titulo, x.desc)).map(x => it('tarefa', x.id, x.titulo, x.casoId ? cliente(S.um('casos', x.casoId)) : usuario(x.resp))), 4), g('Benefícios', bl.filter(x => x.n >= 100).map(x => it('bloco', x.b.id, x.b.nome, 'Documentos e requisitos')), 5), bl.some(x => x.docs.length) ? cab('Documentos') + it('buscadoc', q, `Ver "${q}" em ${pl(bl.filter(x => x.docs.length).length, 'benefício', 'benefícios')}`, 'Abre os blocos de documentos já filtrados') : ''].filter(Boolean);
  el.innerHTML = r.join('') || '<p class="nota" style="padding:12px">Nada encontrado.</p>'; el.hidden = false;
});
$('#busca').addEventListener('keydown', ev => { if (ev.key === 'Escape') $('#resultados').hidden = true; if (ev.key === 'Enter') $('#resultados button')?.click(); });
$('#busca').addEventListener('keydown', ev => { if (ev.key === 'ArrowDown') { ev.preventDefault(); $('#resultados button')?.focus(); } });
$('#resultados').addEventListener('keydown', ev => { const l = [...ev.currentTarget.querySelectorAll('button')], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (ev.key === 'Escape') { ev.currentTarget.hidden = true; $('#busca').focus(); } if (d) { ev.preventDefault(); (l[i + d] || (i + d < 0 ? $('#busca') : l[i])).focus(); } });
$('#pula').addEventListener('click', ev => { ev.preventDefault(); $('#tela').focus(); });
addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.body.classList.contains('menu-aberto')) { A.menumais(); $('#nav-mais').focus(); } });
let telaAtual = rota();
addEventListener('hashchange', () => {
  // Voltar com uma ficha aberta fecha a ficha e mantém a tela.
  if (dlg.open && rota() !== telaAtual) { history.replaceState(null, '', '#' + telaAtual); tentarFechar(); return; }
  telaAtual = rota(); document.body.classList.remove('menu-aberto'); desenhar(); $('#tela').scrollTop = 0; if (!dlg.open) $('#tela').focus({ preventScroll: true });
});

// Arrastar cartões (computador). No celular, use Mover.
let pego = null; const alvo = ev => ev.target.closest?.(pego?.caso ? '[data-solta]' : '[data-soltat]');
document.addEventListener('dragstart', ev => { const c = ev.target.closest?.('.cartao'); if (!c) return; pego = { ...c.dataset }; arrastando = true; ev.dataTransfer.setData('text/plain', ''); ev.dataTransfer.effectAllowed = 'move'; });
document.addEventListener('dragover', ev => { if (!pego) return; const a = alvo(ev); document.querySelectorAll('.alvo').forEach(x => x !== a && x.classList.remove('alvo')); if (a) { ev.preventDefault(); a.classList.add('alvo'); } });
document.addEventListener('drop', ev => { if (!pego) return; const a = alvo(ev); ev.preventDefault(); if (!a) return; const p = pego; arrastando = false; (p.caso ? a.dataset.solta && mover(p.caso, a.dataset.solta) : concluir(p.tarefa, a.dataset.soltat))?.catch?.(falha); });
document.addEventListener('dragend', () => { pego = null; arrastando = false; document.querySelectorAll('.alvo').forEach(x => x.classList.remove('alvo')); if (pendente) { pendente = false; desenhar(); } });

// Pessoas e números inventados. Só entram se a pessoa pedir.
async function exemplos() {
  const h = hoje(), us = euId(), p = [['Marlene Sodré Vilar', '1961-04-18', 'Costureira', 'Indicação'], ['Everaldo Pinho Castanho', '1984-09-02', 'Pedreiro', 'WhatsApp'], ['Jurema Alencar Tobias', '1957-11-23', 'Agricultora', 'Passou no local'], ['Dalton Freire Gusmão', '1959-02-09', 'Motorista', 'Indicação'], ['Ivonete Bastos Rangel', '1992-06-30', 'Vendedora', 'Instagram'], ['Nilson Queiroz Amparo', '1966-08-14', 'Vigilante', 'Google'], ['Celina Duarte Moura', '1971-01-05', 'Do lar', 'Indicação'], ['Osório Lacerda Pimentel', '1960-12-29', 'Marceneiro', 'WhatsApp']];
  const ids = p.map((_, i) => 'ex-p' + i); for (let i = 0; i < p.length; i++) await S.put('contatos', { id: ids[i], ex: true, nome: p[i][0], nascimento: p[i][1], profissao: p[i][2], origem: p[i][3], tipo: 'Cliente', nacionalidade: 'Brasileira', telefone: `(00) 5550-01${10 + i}`, cidade: 'Cidade Exemplo', criado: maisDias(h, -i * 9) });
  const k = [[0, 'idade', 'exigencia', 8, 2400], [1, 'incapacidade', 'pericia', 5, 1500], [2, 'rural', 'analise', 71, 3000], [3, 'tempo', 'preparar', 6, 2800], [4, 'maternidade', 'concedido', 2, 900], [5, 'tempo', 'docs', 11, 2800], [6, 'bpcdef', 'proposta', 9, 1800], [7, 'idade', 'novo', 1, 0], [2, 'cnis', 'analise', 20, 400]];
  for (let i = 0; i < k.length; i++) { const [c, s, et, d, v] = k[i], at = etapaDe(et).fase === 'atendimento', ini = maisDias(h, -d - 25), ins = ['inss', 'recurso', 'concluido'].includes(etapaDe(et).fase), de = maisDias(h, -d);
    await S.put('casos', { ...(et === 'exigencia' ? { exig: { ciencia: maisDias(h, -26), ...Rotina.datasExigencia(maisDias(h, -26)), limite: maisDias(h, 4), itens: [{ t: 'Carteira de trabalho legível, páginas 12 a 15', quem: 'cliente', ok: false }, { t: 'Requerimento assinado', quem: 'eu', ok: true }], enviada: '' } } : {}), ...(et === 'pericia' ? { pericia: { d: maisDias(h, 3), h: '09:40', local: 'Agência Exemplo', situacao: '' } } : {}), id: 'ex-c' + i, ex: true, clienteId: ids[c], servico: s, etapa: et, desde: de, criado: at ? de : ini, hist: at ? [{ etapa: et, d: de, por: us }] : [{ etapa: 'novo', d: ini, por: us }, { etapa: 'docs', d: maisDias(ini, 6), por: us }, ...(ins ? [{ etapa: 'protocolado', d: maisDias(ini, 15), por: us }] : []), ...(et === 'docs' ? [] : [{ etapa: et, d: de, por: us }])], responsavel: us, honorarios: v, fechamento: at ? '' : maisDias(ini, 6), procData: at ? '' : maisDias(ini, 6), contratoData: at ? '' : maisDias(ini, 6), protocolo: ins ? `EXEMPLO-${1000 + i}` : '', der: ins ? maisDias(ini, 15) : '', resultado: et === 'concedido' ? 'Concedido' : et === 'preparar' ? 'Indeferido' : '', resultadoData: ['concedido', 'preparar'].includes(et) ? de : '', docs: (cfg().servicos.find(x => x.id === s)?.docs || []).map((t, j) => ({ t, ok: ins || (!at && j < 3), link: '' })), andamentos: ins ? [{ id: uid(), d: maisDias(ini, 15), tipo: 'protocolo', txt: '', por: us }, ...({ exigencia: [{ id: uid(), d: de, tipo: 'exigencia', txt: 'Apresentar carteira de trabalho legível, páginas 12 a 15.', por: us }], pericia: [{ id: uid(), d: de, tipo: 'pericia', txt: `Marcada para ${br(maisDias(h, 3))} às 09:40`, por: us }], preparar: [{ id: uid(), d: de, tipo: 'indeferido', txt: 'Tempo de contribuição não reconhecido.', por: us }], concedido: [{ id: uid(), d: de, tipo: 'concedido', txt: '', por: us }] }[et] || [])] : [] }); }
  const T0 = (id, tipo, c, data, o = {}) => { const tp = cfg().tipos.find(x => x.id === tipo) || { nome: 'Tarefa', pontos: 10 }; return S.put('tarefas', { id: 'ex-t' + id, ex: true, titulo: tp.nome, tipo, pontos: tp.pontos, casoId: 'ex-c' + c, contatoId: ids[k[c][0]], resp: us, por: us, data, status: 'afazer', criado: maisDias(h, -8), coment: [], ...o }); };
  await T0(1, 'exigencia', 0, maisDias(h, 2), { fatal: maisDias(h, 4), importante: true, desc: 'Apresentar carteira de trabalho legível, páginas 12 a 15.' }); await T0(2, 'pericia', 1, maisDias(h, 3), { hora: '09:40' }); await T0(3, 'recurso', 3, maisDias(h, 19), { fatal: maisDias(h, 24) }); await T0(4, 'cobrardocs', 5, maisDias(h, -2), { urgente: true }); await T0(5, 'avisar', 4, h, { hora: '14:00' }); await T0(6, 'acompanhar', 2, h); await T0(7, 'atender', 7, maisDias(h, 1), { hora: '10:30' }); await T0(8, 'protocolar', 0, h, { status: 'feita', feitaEm: h + ' 09:10' }); await T0(9, 'cnis', 3, maisDias(h, -7), { status: 'feita', feitaEm: h + ' 11:25' });
  const L = (id, tipo, desc, valor, venc, pago, categoria, c) => S.put('lancamentos', { id: 'ex-l' + id, ex: true, tipo, desc, valor, venc, pago, categoria, casoId: c === undefined ? '' : 'ex-c' + c, criado: h });
  await L(1, 'receita', 'Entrada', 800, h, h, 'Entrada', 0); await L(2, 'receita', 'Honorários (1/2)', 450, h, h, 'Honorários', 4); await L(3, 'receita', 'Honorários (2/2)', 450, mesmoDia(h, 1), '', 'Honorários', 4); await L(4, 'receita', 'Parcela de honorários', 500, maisDias(h, -6), '', 'Honorários', 1); await L(5, 'despesa', 'Aluguel', 750, h, h, 'Aluguel e contas'); await L(6, 'despesa', 'Aluguel', 750, mesmoDia(h, 1), '', 'Aluguel e contas'); await L(7, 'receita', 'Honorários', 1400, mesmoDia(h, 2), '', 'Honorários', 3);
}
