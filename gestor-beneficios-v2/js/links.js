// Formulários: escolher, preencher aqui, baixar ou mandar o link para o cliente responder.
const LINK_FORM = 'https://claude.ai/artifact/D9wMLjVDJVK1aCLSEf26WM';
const formsTodos = () => [...PUBLICOS.map(([k, n]) => ({ k: 'pub:' + k, h: 't-' + k, nome: 'Triagem: ' + n, area: '' })), ...REPF.formularios.map(f => ({ k: f.id, h: 'f-' + f.id, nome: f.nome, para: f.para, area: BEN.get(f.beneficios[0])?.area || '', completo: f.id === 'completo' }))];
const linkForm = h => `${(cfg().empresa.linkForm || LINK_FORM).replace(/#.*$/, '')}#${h}${Rotina.fone(cfg().empresa.telefone) ? '-' + Rotina.fone(cfg().empresa.telefone) : ''}`;
const linhaForm = f => `<li><div class="txt"><b>${esc(f.nome)}</b>${f.para && !f.completo ? `<div class="nota">${esc(f.para)}</div>` : f.completo ? '<div class="nota">Mais de 100 perguntas. Melhor para preencher com a pessoa.</div>' : ''}</div><div class="acoes">${btA('enviarform', f.k, '', 'Enviar link', 'peq forte')}${btA('preencherform', f.k, '', 'Preencher aqui', 'peq')}</div></li>`;
T.formularios = () => {
  const l = formsTodos(), q = V.fq, ach = q ? l.filter(f => achou(q, f.nome, f.para)) : l, tem = Rotina.fone(cfg().empresa.telefone), esp = S.lista('contatos').filter(p => p.formEnviado && !(p.formRecebido >= p.formEnviado.d)).sort((a, b) => a.formEnviado.d.localeCompare(b.formEnviado.d)), ul = x => `<ul class="fila">${x.map(linhaForm).join('')}</ul>`;
  return `<div class="cab"><h1>Formulários</h1><button class="bt forte" data-a="recebiform">Recebi respostas</button></div>
  ${tem ? '' : `<div class="ficha"><h3>Falta o seu WhatsApp</h3><p>As respostas do cliente chegam no seu número. Coloque o telefone com DDD em Empresa.</p><div class="linha">${btA('empresa', '', '', 'Colocar meu número', 'forte')}</div></div>`}
  ${esp.length ? `<section><h2>Esperando resposta</h2><ul class="fila">${esp.slice(0, 8).map(p => `<li><div class="txt">${lk('contato', p.id, p.nome)}<div class="motivo">${esc(formsTodos().find(f => f.k === p.formEnviado.k)?.nome || 'Formulário')}, enviado em ${br(p.formEnviado.d)}</div></div><div class="acoes">${btA('enviarform', p.formEnviado.k, p.id, 'Mandar de novo', 'peq')}${btA('recebiform', p.id, '', 'Recebi', 'peq forte')}</div></li>`).join('')}</ul></section>` : ''}
  <div class="linha filtros"><label style="flex:1 1 320px;max-width:560px">Achar formulário<input id="f-fq" data-f="fq" type="search" value="${esc(q)}" placeholder="Exemplo: maternidade mei, roça, pensão" style="width:100%"></label></div>
  ${q ? (ach.length ? ul(ach) : '<p class="vazio">Nenhum formulário com esse nome.</p>') : `<section><h2>Triagem, quando ainda não sabe o benefício</h2>${ul(l.filter(f => !f.area && !f.completo || f.completo))}</section><section><h2>Por benefício</h2>${REPA.map(a => { const la = l.filter(f => f.area === a.area && !f.completo), ab = V.fArea === a.area; return `<section class="area"><button type="button" id="fa-${a.area}" data-a="fareaabre" data-id="${a.area}" aria-expanded="${ab}">${svg('<path d="m9 6 6 6-6 6"/>')}<b>${esc(curto(a))}</b><span>${pl(la.length, 'formulário', 'formulários')}</span></button>${ab ? `<div class="dentro">${ul(la)}</div>` : ''}</section>`; }).join('')}</section>`}`;
};
Object.assign(V, { fq: '', fArea: '' });
D.enviarform = a => {
  const f = formsTodos().find(x => x.k === a.k), p = S.um('contatos', a.contato) || {}, url = linkForm(f.h), us = usuario(euId()), emp = cfg().empresa.nome;
  const txt = `Oi${p.nome ? ', ' + Rotina.primeiro(p.nome) : ''}!${us === 'Eu' ? '' : ` Aqui é ${us}${emp ? ', da ' + emp : ''}.`} Para eu ver o que se aplica ao seu caso, responda este formulário. As perguntas são simples e aparecem uma de cada vez. No fim, toque em "Enviar pelo WhatsApp".\n\n${url}`, l = Rotina.link(p.telefone, txt);
  return { titulo: 'Enviar formulário', sub: f.nome, corpo: `${Rotina.fone(cfg().empresa.telefone) ? '' : `<p style="margin-bottom:14px"><span class="tag y">Falta o seu WhatsApp</span> Sem ele, o cliente só consegue copiar as respostas. ${lk('empresa', '', 'Colocar meu número')}</p>`}` + campos(`${F('contato', 'Para quem', 'select', a.contato, { op: opContatos(), vazio: 'Só quero o link', w: 'i', at: 'data-refaz="form"' })}${F('txt', 'Mensagem', 'area', txt, { w: 'i', r: 8 })}`) + `<div class="ficha" style="margin-top:16px"><span class="nota">Link</span><div style="overflow-wrap:anywhere">${esc(url)}</div><div class="linha">${btA('copia', url, '', 'Copiar só o link')}<a class="bt" href="${esc(url)}" target="_blank" rel="noopener">Ver como o cliente vê</a></div></div>${p.id && !l ? '<p><span class="tag y">Sem WhatsApp</span> O cadastro deste cliente está sem telefone com DDD.</p>' : ''}`,
    pe: `${l ? `<a class="bt forte" id="zap-abre" href="${esc(l)}" target="_blank" rel="noopener">Abrir no WhatsApp</a>` : ''}${btA('copiamsg', '', '', 'Copiar mensagem')}${p.id ? btA('formenviado', '', '', 'Já enviei', 'dir') : ''}` };
};
dlg.addEventListener('input', ev => { const a = pilha.at(-1); if (a?.n === 'enviarform' && ev.target.name === 'txt' && $('#zap-abre')) $('#zap-abre').href = Rotina.link(S.um('contatos', a.a.contato)?.telefone, ev.target.value); });
dlg.addEventListener('change', ev => { if (ev.target.dataset.refaz === 'form') { pilha.at(-1).a = { ...pilha.at(-1).a, contato: ev.target.value }; reabrir(); } });
// Lê o código que vem no fim da mensagem. Só aceita perguntas e respostas que existem.
function lerRespostas(t) {
  const m = String(t).replace(/\s+/g, '').match(/GB1;([ft]-[a-z0-9-]+);(.*?);FIM/); if (!m) return null; const r = {}; let nome = '';
  for (const par of m[2].split(';')) {
    const i = par.indexOf('='), k = par.slice(0, i); let v; try { v = decodeURIComponent(par.slice(i + 1)); } catch { continue; } if (k === 'n') { nome = v.slice(0, 120); continue; }
    const q = PERG.get(k); if (!q) continue; if (q.tipo === 'sim_nao') { if (v === 's' || v === 'n') r[k] = v === 's'; } else if (q.tipo === 'numero') { const n = Number(v); if (v !== '' && Number.isFinite(n) && n >= 0) r[k] = n; } else { const o = (q.opcoes || []).find(o => String(o[0]) === v); if (o) r[k] = o[0]; }
  }
  return { k: m[1].startsWith('t-') ? 'pub:' + m[1].slice(2) : m[1].slice(2), nome, r };
}
D.recebiform = () => ({ titulo: 'Recebi respostas', corpo: campos(F('txt', 'Cole aqui a mensagem do cliente', 'area', '', { w: 'i', r: 10, dica: 'No WhatsApp, segure a mensagem, toque em Copiar e cole aqui inteira.' })), pe: '<button class="bt forte" type="submit">Ler respostas</button><button class="bt" type="button" data-a="fechar">Cancelar</button>',
  salvar(v) { const d = lerRespostas(v.txt); if (!d) throw erroCampo('txt', 'Não achei o código no fim da mensagem. Copie a mensagem inteira, até a palavra FIM.'); const { contato } = pilha.at(-1).a; return () => trocar('guardaform', { ...d, contato: contato || S.lista('contatos').find(p => norm(p.nome) === norm(d.nome))?.id || '' }); } });
D.guardaform = a => ({ titulo: 'De quem são as respostas?', sub: `${pl(Object.keys(a.r).length, 'resposta lida', 'respostas lidas')}. Nome no formulário: ${a.nome || 'em branco'}`, corpo: campos(`${F('id', 'Cliente', 'select', a.contato, { op: opContatos(), vazio: 'Cadastrar cliente novo', w: 'i' })}${F('nome', 'Nome, se for novo', 'text', a.nome)}${F('telefone', 'WhatsApp com DDD, se for novo', 'tel')}`), pe: '<button class="bt forte" type="submit">Salvar e ver benefícios</button>',
  async salvar(v) {
    let id = v.id; const o = { perfilEm: hoje(), formRecebido: hoje() };
    if (id) await S.patch('contatos', id, { ...o, perfil: { ...S.um('contatos', id)?.perfil, ...a.r } });
    else { if (!v.nome.trim()) throw erroCampo('nome', 'Escreva o nome ou escolha o cliente.'); conferirNome(v.nome.trim()); id = (await S.put('contatos', { nome: v.nome.trim(), telefone: v.telefone, tipo: 'Cliente', nacionalidade: 'Brasileira', criado: hoje(), ...o, perfil: a.r })).id; }
    return () => { V.pCont = ''; V.pForm = 'rapido'; V.pSec = ''; A.verperfil(id); toast('Respostas salvas no cliente.'); };
  } });
D.escolheform = ({ contato }) => ({ titulo: 'Qual formulário?', sub: S.um('contatos', contato)?.nome, corpo: campos(F('k', 'Formulário', 'select', '', { req: 1, op: formsTodos().map(f => [f.k, f.nome]), vazio: 'Escolha', w: 'i' })), pe: '<button class="bt forte" type="submit">Montar mensagem</button>', salvar: v => () => trocar('enviarform', { k: v.k, contato }) });
Object.assign(A, {
  enviarform: (k, contato) => abrir('enviarform', { k, contato }), formde: id => abrir('escolheform', { contato: id }), fareaabre: id => { V.fArea = V.fArea === id ? '' : id; desenhar(); }, recebiform: id => abrir('recebiform', { contato: id }),
  preencherform: k => { V.pForm = k; V.pSec = ''; location.hash = 'perfil'; },
  formenviado: async () => { const a = pilha.at(-1).a, p = S.um('contatos', a.contato); await S.patch('contatos', p.id, { formEnviado: { k: a.k, d: hoje() }, formRecebido: '', ultimoContato: hoje() }); sujo = false; fechar(); toast('Anotado. Ele aparece em Esperando resposta.', () => S.put('contatos', p)); },
});
