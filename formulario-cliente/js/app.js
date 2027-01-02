// Uma pergunta por vez. Nada é enviado nem guardado pela página: as respostas saem pelo WhatsApp da própria pessoa.
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PERG = new Map(FORM.perguntas.map(q => [q.id, q])), ANO = String(new Date().getFullYear()), PAR = FORM.parametros[ANO] || FORM.parametros[Object.keys(FORM.parametros).filter(k => /^\d{4}$/.test(k)).sort().pop()] || {};
// Link: #f-<formulário>-<telefone> ou #t-<público>-<telefone>
let E = { passo: 'inicio', nome: '', r: {}, visto: [], q: '' }, form = null, fone = '';
function lerLink() { const m = decodeURIComponent(location.hash.slice(1)).match(/^(.+?)(?:-(\d{12,13}))?$/); form = m && FORM.formularios.find(f => f.id === m[1]) || null; fone = m?.[2] || ''; }
const lista = () => (form?.perguntas || []).map(k => PERG.get(k)).filter(q => q && (!q.mostrar || Motor.testar(q.mostrar, Motor.completar(E.r), PAR) !== false));
const ops = q => q.tipo === 'sim_nao' ? [[true, 'Sim'], [false, 'Não']] : (q.opcoes || []).filter(o => o[0] !== 'nao_sei');
const dizer = (q, v) => v === undefined || v === null ? 'Não sei' : q.tipo === 'numero' ? String(v).replace('.', ',') : ops(q).find(o => o[0] === v)?.[1] || 'Não sei';
const codigo = () => ['GB1', form.id, 'n=' + encodeURIComponent(E.nome), ...lista().filter(q => E.r[q.id] != null).map(q => `${q.id}=${encodeURIComponent(E.r[q.id] === true ? 's' : E.r[q.id] === false ? 'n' : E.r[q.id])}`), 'FIM'].join(';');
function mensagem() {
  const cab = `Respostas do formulário\n${form.nome}\nNome: ${E.nome}`, cod = `\n\nCódigo para o sistema (não apague):\n${codigo()}`, t = cab + '\n\n' + lista().map(q => `${q.texto} ${dizer(q, E.r[q.id])}`).join('\n') + cod;
  return encodeURIComponent(t).length < 5000 ? t : cab + cod;
}
function guardar() { try { sessionStorage.setItem('form', JSON.stringify({ h: location.hash, E })); } catch { } }
function ir(passo, q = '') { E.passo = passo; E.q = q; guardar(); pintar(true); }
function proxima(de) { const l = lista(), i = l.findIndex(q => q.id === de); if (E.voltaFim) { E.voltaFim = false; const n = l.find(q => !E.visto.includes(q.id)); return n ? ir('pergunta', n.id) : ir('fim'); } const n = l[i + 1]; n ? ir('pergunta', n.id) : ir('fim'); }
function responder(q, v) { if (v === undefined) delete E.r[q.id]; else E.r[q.id] = v; if (!E.visto.includes(q.id)) E.visto.push(q.id); proxima(q.id); }

const T = {
  inicio: () => `<h1 tabindex="-1">${esc(form.nome)}</h1><p>São perguntas simples, uma de cada vez. Se não souber alguma, toque em “Não sei” e siga.</p><p class="nota">Quando aparecer “a pessoa”, é quem vai receber o benefício. Pode ser você ou alguém da família.</p><label>Nome de quem vai receber o benefício<input id="nome" autocomplete="name" value="${esc(E.nome)}"></label><p class="erro" id="erro" role="alert" hidden></p><button class="bt forte" data-a="comecar">Começar</button><p class="nota">As respostas não ficam guardadas nesta página. No fim, você mesmo envia pelo WhatsApp.</p>`,
  escolha: () => `<h1 tabindex="-1">Sobre o que você quer falar?</h1><div class="ops">${FORM.formularios.filter(f => f.id.startsWith('t-')).map(f => `<button class="bt" data-a="escolher" data-k="${f.id}">${esc(f.nome)}</button>`).join('')}</div>`,
  pergunta: () => {
    const l = lista(), i = l.findIndex(q => q.id === E.q), q = l[i]; if (!q) { E.passo = 'fim'; return T.fim(); } const s = FORM.secoes.find(x => x.id === q.secao)?.titulo || '', v = E.r[q.id];
    return `<div><div class="trilho"><i style="width:${Math.round(i / l.length * 100)}%"></i></div><p class="nota" style="margin-top:8px">${esc(s)}. ${l.length - i === 1 ? 'Última pergunta' : `Faltam cerca de ${l.length - i}`}</p></div><h1 tabindex="-1" id="pg">${esc(q.texto)}</h1>${q.ajuda ? `<p class="nota">${esc(q.ajuda)}</p>` : ''}
    ${q.tipo === 'numero' ? `<input id="num" inputmode="decimal" autocomplete="off" aria-labelledby="pg" value="${esc(v == null ? '' : String(v).replace('.', ','))}"><p class="erro" id="erro" role="alert" hidden></p><button class="bt forte" data-a="numero">Continuar</button>` : `<div class="ops" role="group" aria-labelledby="pg">${ops(q).map(([k, n], j) => `<button class="bt" data-a="opcao" data-k="${j}" aria-pressed="${v === k}">${esc(n)}</button>`).join('')}</div>`}
    <div class="pe"><button class="bt leve" data-a="voltar">Voltar</button><button class="bt leve" data-a="naosei">Não sei</button></div>`;
  },
  fim: () => `<h1 tabindex="-1">Confira e envie</h1><ul class="resp"><li><div><span class="nota">Nome</span><b>${esc(E.nome)}</b></div><button data-a="inicio">Mudar</button></li>${lista().map(q => `<li><div><span class="nota">${esc(q.texto)}</span><b>${esc(dizer(q, E.r[q.id]))}</b></div><button data-a="mudar" data-k="${esc(q.id)}" aria-label="Mudar: ${esc(q.texto)}">Mudar</button></li>`).join('')}</ul>
    <label class="ck"><input type="checkbox" id="ok"${E.ok ? ' checked' : ''}><span>Concordo em enviar estas respostas, inclusive as de saúde, só para o meu atendimento.</span></label><p class="erro" id="erro" role="alert" hidden></p>
    ${fone ? `<a class="bt forte" id="enviar" data-a="enviar" target="_blank" rel="noopener" href="https://wa.me/${fone}?text=${encodeURIComponent(mensagem())}">Enviar pelo WhatsApp</a>` : ''}<button class="bt${fone ? '' : ' forte'}" data-a="copiar">Copiar respostas</button><p class="nota" id="aviso" role="status">${fone ? 'O WhatsApp abre com tudo escrito. Falta só tocar em enviar. Se não abrir, copie as respostas e cole na conversa.' : 'Cole na conversa do WhatsApp com quem mandou este link.'}</p>`,
};
function pintar(foco) { if (!form) E.passo = 'escolha'; else if (E.passo === 'escolha') E.passo = 'inicio'; $('#nome-form').textContent = form ? form.nome : 'Formulário de atendimento'; $('#tela').innerHTML = T[E.passo](); if (foco) { scrollTo(0, 0); $('h1').focus({ preventScroll: true }); } }
const erro = t => { const e = $('#erro'); e.textContent = t; e.hidden = false; };
const A = {
  escolher: k => { form = FORM.formularios.find(f => f.id === k); ir('inicio'); },
  comecar: () => { E.nome = $('#nome').value.trim(); if (!E.nome) { erro('Escreva o nome para começar.'); return $('#nome').focus(); } const n = lista().find(q => !E.visto.includes(q.id)); n ? ir('pergunta', n.id) : ir('fim'); },
  inicio: () => ir('inicio'), mudar: k => { E.voltaFim = true; ir('pergunta', k); },
  opcao: k => { const q = PERG.get(E.q); responder(q, ops(q)[+k][0]); }, naosei: () => responder(PERG.get(E.q), undefined),
  numero: () => { const q = PERG.get(E.q), t = $('#num').value.trim().replace(/R\$|\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'), n = Number(t); if (!t || !Number.isFinite(n) || n < 0 || (/^idade/.test(q.id) && n > 120)) { erro(t ? 'Confira o número.' : 'Escreva um número ou toque em “Não sei”.'); return $('#num').focus(); } responder(q, n); },
  voltar: () => { const l = lista(), i = l.findIndex(q => q.id === E.q); if (E.voltaFim) { E.voltaFim = false; return ir('fim'); } i > 0 ? ir('pergunta', l[i - 1].id) : ir('inicio'); },
  copiar: async () => { if (!E.ok) return faltaOk(); const t = mensagem(); let ok = true; try { await navigator.clipboard.writeText(t); } catch { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); ok = document.execCommand('copy'); x.remove(); } $('#aviso').textContent = ok ? 'Copiado. Agora cole na conversa do WhatsApp e envie.' : 'Não consegui copiar neste aparelho.'; },
};
const faltaOk = () => { erro('Marque que concorda antes de enviar.'); $('#ok').focus(); };
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'enviar') { if (!E.ok) { ev.preventDefault(); faltaOk(); } return; } A[b.dataset.a](b.dataset.k); });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ['nome', 'num'].includes(ev.target.id)) { ev.preventDefault(); A[ev.target.id === 'nome' ? 'comecar' : 'numero'](); } });
document.addEventListener('input', ev => { if (ev.target.id === 'nome') { E.nome = ev.target.value; guardar(); } if (ev.target.id === 'ok') { E.ok = ev.target.checked; $('#erro').hidden = true; guardar(); } });
addEventListener('hashchange', () => { E = { passo: 'inicio', nome: E.nome, r: {}, visto: [], q: '' }; lerLink(); pintar(true); });
lerLink(); try { const g = JSON.parse(sessionStorage.getItem('form')); if (g?.h === location.hash && form) E = g.E; } catch { }
pintar();
