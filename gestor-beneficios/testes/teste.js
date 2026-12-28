// Teste de ponta a ponta no navegador. Rodar: node testes/teste.js [pasta-das-imagens]
// As partes (repertorio, fluxo, telas, nuvem) usam navegadores separados e rodam ao mesmo tempo.
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), fs = require('fs'), os = require('os');
const url = 'file://' + path.resolve(__dirname, '../index.html'), fotos = process.argv[2];
async function parte(qual) {
  const b = await chromium.launch({ env: { ...process.env, LC_ALL: 'C.UTF-8' } }), erros = [], cx = await b.newContext({ viewport: { width: 1360, height: 850 }, locale: 'pt-BR', acceptDownloads: true }), p = await cx.newPage(); cx.setDefaultTimeout(5000);
  const olhar = pg => { pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && !/fonts|ERR_|Espere os dados|Informe a data|Preencha|CPF|em uso|tem casos/.test(m.text()) && erros.push(m.text())); };
  olhar(p); await p.goto(url); const ok = n => console.log('ok  ' + n), ir = r => p.evaluate(r => { location.hash = r; }, r).then(() => p.waitForTimeout(60));
  const g = ex => p.evaluate(ex), salvar = async () => { await p.click('#pl-form [type=submit]'); await p.waitForTimeout(120); };
  const foto = async (n, pg = p) => { if (fotos) await pg.screenshot({ path: path.join(fotos, n + '.png') }); };
  await p.waitForSelector('.inicio');
  if (qual === 'repertorio') {
  // Características -> benefícios
  await ir('perfil'); assert.equal(await p.locator('.rank li').count(), 0); await p.click('.chips button:has-text("Está grávida")'); await p.click('.chips button:has-text("É MEI")');
  assert.equal(await p.locator('.rank li').first().locator('.lk').innerText(), await g(`BEN.get('salario-maternidade-mei').nome`)); assert(await p.isVisible('.prox')); await foto('20-perfil'); ok('características mostram o benefício certo em primeiro');
  const ant = await g(`Object.keys(V.pR).length`); const px = p.locator('.prox'); if (await px.locator('.esc button').count()) await px.locator('.esc button').first().click(); else if (await px.locator('select').count()) await px.locator('select').selectOption({ index: 1 }); else { await px.locator('input').fill('30'); await px.locator('input').dispatchEvent('change'); }
  await p.waitForTimeout(80); assert.equal(await g(`Object.keys(V.pR).length`), ant + 1); ok('pergunta sugerida refina a nota');
  await p.click('[data-a=perfilsalva]'); await p.fill('#c-nome', 'Maria Perfil'); await salvar(); assert.equal(await g(`S.lista('contatos')[0].perfil.trabalho`), 'mei'); ok('respostas salvas no cliente');
  const [fw] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=formword]')]); assert.match(fw.suggestedFilename(), /\.docx$/); ok('formulário em branco sai em Word');
  // Blocos: busca, variações e barra
  await ir('blocos'); assert.equal(await p.locator('.bloco').count(), await g(`BEN.size`)); await p.fill('#f-bq', 'recibo de terra'); await p.waitForTimeout(80); assert(await p.locator('.bloco').count() > 0, 'acha recibo de terra'); assert.equal(await p.evaluate(() => document.activeElement.id), 'f-bq'); await foto('21-blocos-busca');
  await p.fill('#f-bq', 'mei'); await p.waitForTimeout(80); await p.click('[data-a=bloco][data-id=salario-maternidade-mei]'); const pc = () => p.locator('.topo-forca b').first().innerText().then(parseFloat); assert.equal(await pc(), 0); await p.fill('#f-dq', '');
  const nob = await p.locator('.nivel.obrigatorio input[type=checkbox]').count(); let ult = 0; for (let i = 0; i < nob; i++) { await p.locator('.nivel.obrigatorio input[type=checkbox]').nth(i).check(); const n = await pc(); assert(n >= ult); ult = n; } const base = ult; assert(base >= 55 && base < 75, 'obrigatórios = normal ' + base); await foto('22-bloco-normal');
  for (const nv of ['recomendado', 'opcional']) { const n = await p.locator(`.nivel.${nv} input[type=checkbox]`).count(); for (let i = 0; i < n; i++) await p.locator(`.nivel.${nv} input[type=checkbox]`).nth(i).check(); } assert(await pc() > base, 'completo sobe'); await foto('23-bloco-alto'); ok('barra: obrigatórios = normal, tudo = mais alta');
  await p.locator('.nivel select').first().selectOption('0'); for (const a of ['req', 'pedir', 'risco', 'duv']) { await p.click(`.abas [data-id=${a}]`); assert((await p.innerText('#painel-lateral')).length > 300); } await foto('24-duvidas'); ok('abas do bloco');
  // Do bloco para o caso, com os documentos já marcados
  await p.click('[data-a=casorep]'); assert.equal(await p.inputValue('#c-servico'), 'rep:salario-maternidade-mei'); await salvar(); assert(await g(`S.lista('casos')[0].docs.filter(d=>d.ok).length`) > 5); await p.click('.abas [data-id=docs]'); const okd = () => g(`S.lista('casos')[0].docs.filter(d=>d.ok).length`), q0 = await okd(); await p.locator('.nivel.obrigatorio input[type=checkbox]').first().uncheck(); await p.waitForTimeout(120); assert.equal(await okd(), q0 - 1); await foto('25-caso-docs'); ok('caso leva os documentos e a barra'); await p.click('.pl-pe [data-a=fechar]');
  // Especialistas (Claude simulado)
  await g(`(S.modo='nuvem', window.claude={use:async()=>Object.assign(async(t,o)=>{window.PED=t;o.onText({text:'Pode <b>pedir</b>',delta:''});return{text:'Pode <b>pedir</b>',truncated:false}},{limits:async()=>({})})}, 1)`); await ir('especialistas'); await p.click('[data-a=esparea][data-id=rural]'); await p.fill('#esp-q', 'Recibo de terra serve?'); await p.click('[data-a=chat]'); await p.waitForSelector('text=Pode <b>pedir</b>'); assert(await g(`new Blob([JSON.stringify(PED)]).size < 262144 && PED[0].content.toLowerCase().includes('recibo')`)); await foto('26-especialista'); ok('especialista recebe o repertório e responde');
  await p.setViewportSize({ width: 390, height: 844 }); for (const r of ['perfil', 'blocos', 'especialistas']) { await ir(r); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rola de lado: ' + r); await foto('3-' + r); } await ir('blocos'); await p.locator('.bloco').first().click(); await p.waitForTimeout(80); assert(await p.evaluate(() => { const d = document.querySelector('#painel-lateral'); return d.scrollWidth <= d.clientWidth; }), 'painel rola de lado'); await foto('3-bloco'); ok('celular');
  }
  if (qual === 'fluxo') {
  await foto('00-vazio');

  // Regras puras
  assert.deepEqual(await g(`['1.234,56','1234.56','1.500','2400','R$ 10,5'].map(numero)`), [1234.56, 1234.56, 1500, 2400, 10.5]);
  assert.deepEqual(await g(`[maisUteis('2026-12-24',1), maisUteis('2027-02-05',1), mesmoDia('2027-01-31',1), ehFeriado('2027-03-26'), entre('2026-12-28','2027-01-27')]`), ['2026-12-28', '2027-02-08', '2027-02-28', true, 30]);
  assert.deepEqual(await g(`[cpfOk('529.982.247-25'), cpfOk('529.982.247-24'), cpfOk('11111111111')]`), [true, false, false]); ok('datas, dinheiro e CPF');

  // Cliente -> caso
  await p.click('[data-id=contato][data-a=novo]'); await p.fill('#c-nome', 'Ana <img src=x onerror=alert(1)> Teste'); await p.fill('#c-cpf', '52998224724'); await salvar();
  assert(await p.isVisible('#toast.erro')); assert.equal(await g(`S.lista('contatos').length`), 0);
  await p.fill('#c-cpf', '52998224725'); await salvar(); assert.equal(await p.textContent('#pl-titulo'), 'Novo caso'); ok('cliente com CPF validado e escapado');
  await p.selectOption('#c-servico', 'rep:aposentadoria-idade-transicao'); await p.fill('#c-honorarios', '2.400,00'); await salvar();
  assert.equal(await g(`S.lista('casos')[0].honorarios`), 2400); assert.equal(await g(`S.lista('casos')[0].docs.length`), await g(`BEN.get('aposentadoria-idade-transicao').documentos.length`)); ok('caso criado com lista de documentos');

  // Etapa com fluxo, fechamento e desfazer
  await p.selectOption('#mv-etapa', 'docs'); await p.waitForTimeout(150);
  assert.deepEqual(await g(`[S.lista('tarefas').length, S.lista('casos')[0].fechamento === hoje(), S.lista('casos')[0].hist.length]`), [3, true, 2]);
  await p.click('#toast button'); await p.waitForTimeout(150); assert.deepEqual(await g(`[S.lista('tarefas').length, S.lista('casos')[0].etapa]`), [0, 'novo']); ok('etapa dispara fluxo e desfaz');

  // Exigência
  await p.click('[data-a=mov]'); await p.selectOption('#c-tipo', 'exigencia'); await p.fill('#c-d', await g('maisDias(hoje(),-3)')); await p.dispatchEvent('#c-d', 'change');
  assert.equal(await p.inputValue('#c-quando'), await g('maisDias(hoje(),27)')); await p.fill('#c-txt', 'Enviar CTPS'); await salvar();
  assert.deepEqual(await g(`(()=>{const t=S.lista('tarefas')[0],c=S.lista('casos')[0];return [t.fatal===maisDias(hoje(),27),t.data===maisDias(hoje(),22),c.etapa,c.andamentos[0].txt]})()`), [true, true, 'exigencia', 'Enviar CTPS']);
  await p.click('[data-a=mov]'); await p.selectOption('#c-tipo', 'cumprida'); await salvar(); assert.equal(await g(`S.lista('tarefas')[0].status`), 'feita'); ok('exigência vira prazo e cumprir encerra');
  await p.click('[data-a=mov]'); await p.selectOption('#c-tipo', 'pericia'); await salvar(); assert(await p.isVisible('#toast.erro')); await p.fill('#c-quando', await g('maisDias(hoje(),4)')); await p.fill('#c-hora', '09:30'); await salvar(); assert.equal(await g(`S.lista('tarefas').find(t=>t.tipo==='pericia').hora`), '09:30'); ok('perícia exige data e entra na agenda');

  // Financeiro
  await p.click('.abas [data-id=fin]'); await p.click('[data-a=lanccaso][data-k=receita]'); assert.equal(await p.inputValue('#c-valor'), '2400'); await p.fill('#c-valor', '1000'); await p.selectOption('#c-modo', 'parcela'); await p.fill('#c-vezes', '3'); await salvar();
  assert.deepEqual(await g(`S.lista('lancamentos').map(x=>x.valor)`), [333.34, 333.33, 333.33]); await p.click('[data-a=quitar] >> nth=0'); await p.waitForTimeout(100); assert.equal(await g(`S.lista('lancamentos').filter(x=>x.pago).length`), 1); ok('parcelas somam o total');
  await p.click('.pl-pe [data-a=fechar]');

  // Modelo: escrever, inserir campo, gerar, Word
  await ir('modelos'); assert(await p.isVisible('text=Aqui só entram os seus modelos')); await p.click('[data-id=modelo][data-a=novo]'); await p.fill('#c-nome', 'Declaração'); await p.click('#editor'); await p.keyboard.type('Eu, '); await p.selectOption('#ins-campo', 'cliente.nome'); await p.keyboard.type(', RG '); await p.selectOption('#ins-campo', 'cliente.rg'); await salvar();
  assert.match(await g(`S.lista('modelos')[0].html`), /Eu, \{\{cliente.nome\}\}, RG \{\{cliente.rg\}\}/);
  await p.click('[data-a=gerar]'); await p.selectOption('#c-caso', await g(`S.lista('casos')[0].id`)); assert.match(await p.innerText('#editor'), /Ana <img src=x/); assert(await p.isVisible('text=RG (cliente)')); await foto('01-gerar');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=docx]')]), arq = path.join(os.tmpdir(), 'gb-teste.docx'); await dl.saveAs(arq); await p.waitForTimeout(150); ok('modelo próprio preenchido e baixado em Word');
  await p.click('.pl-pe [data-a=fechar]'); await p.setInputFiles('#imp-modelo', arq); await p.waitForSelector('#editor'); assert.match(await p.innerText('#editor'), /Eu, Ana <img src=x/); ok('importa .docx (o próprio arquivo gerado)');
  await p.click('.pl-pe [data-a=fechar]'); assert(await p.isVisible('#editor'), 'pede confirmação'); await p.click('.pl-pe [data-a=fechar]'); assert.equal(await p.isVisible('#editor'), false); ok('avisa antes de descartar');

  // Formulário empilhado guarda o que foi digitado
  await p.click('[data-a=adicionar]'); await p.click('[data-a=troca][data-id=tarefa]'); await p.fill('#c-titulo', 'Tarefa solta'); await p.selectOption('#c-casoId', { index: 1 }); await salvar(); await ir('tarefas');
  await p.click('text=Tarefa solta'); await p.fill('#c-desc', 'rascunho'); await p.click('.pl-pe [data-a=caso]'); await p.click('.pl-pe [data-a=fechar]'); assert.equal(await p.inputValue('#c-desc'), 'rascunho'); await salvar(); ok('rascunho sobrevive a outra ficha');

  // Apagar protegido, backup e restauração
  await ir('contatos'); await p.click('td [data-a=contato]'); await p.click('[data-a=apagar]'); await p.waitForTimeout(80); assert.equal(await g(`S.lista('contatos').length`), 1); await p.click('.pl-pe [data-a=fechar]');
  await ir('config'); await p.click('[data-id=dados]'); const [bk] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=backup]')]), arqb = path.join(os.tmpdir(), 'gb-backup.json'); await bk.saveAs(arqb);
  const antes = await g(`COLS.map(c=>S.lista(c).length).join()`); await g(`localStorage.clear()`); await p.reload(); await ir('config'); await p.click('[data-id=dados]'); await p.setInputFiles('#imp-backup', arqb); await p.waitForTimeout(300); assert.equal(await g(`COLS.map(c=>S.lista(c).length).join()`), antes); ok('backup e restauração');
  await p.click('[data-id=tipos]'); await p.click('[data-k=tipos][data-id=protocolar]'); await p.click('[data-a=apagar]'); await p.waitForTimeout(80); assert(await p.isVisible('#toast.erro')); await p.click('.pl-pe [data-a=fechar]'); ok('não apaga item em uso');

  } else if (qual === 'telas') {
  // Exemplos em todas as telas, computador e celular, claro e escuro
  await p.click('[data-a=exemplo]'); await p.waitForTimeout(500);
  const telas = ['painel', 'crm', 'casos', 'contatos', 'prazos', 'tarefas', 'agenda', 'modelos', 'financeiro', 'gestao', 'config'];
  for (const t of telas) { await ir(t); await foto('d-' + t); const tx = await p.innerText('#tela'); assert(!/undefined|NaN|\[object/.test(tx), t + ': ' + tx.match(/.{0,30}(undefined|NaN|\[object).{0,20}/)); }
  await ir('crm'); await p.dragAndDrop('[data-caso=ex-c2]', '[data-solta=exigencia].col'); await p.waitForTimeout(150); assert.equal(await g(`S.um('casos','ex-c2').etapa`), 'exigencia'); ok('arrasta no CRM');
  await p.click('[data-caso=ex-c0] [data-a=caso]'); await p.click('.abas [data-id=mov]'); await foto('d-caso'); await p.click('.pl-pe [data-a=fechar]');
  await p.fill('#busca', 'marlene'); assert(await p.isVisible('#resultados button')); await p.fill('#busca', '');
  await ir('casos'); await p.click('#f-q'); await p.keyboard.type('jurema', { delay: 15 }); assert.equal(await p.inputValue('#f-q'), 'jurema'); assert.equal(await p.locator('#tela tbody tr').count(), 2); ok('busca sem perder o foco');
  await p.setViewportSize({ width: 390, height: 800 }); for (const t of telas) { await ir(t); assert(await g(`document.documentElement.scrollWidth <= innerWidth && $('#tela').scrollWidth <= $('#tela').clientWidth + 1`), 'rolagem lateral em ' + t); if (['painel', 'crm', 'casos'].includes(t)) await foto('m-' + t); }
  await p.setViewportSize({ width: 1360, height: 850 }); await g(`document.documentElement.dataset.theme='dark'`); await ir('painel'); await foto('e-painel'); await ir('config'); await p.click('[data-id=dados]'); await p.click('[data-a=apagaex]'); await p.waitForTimeout(400); assert.equal(await g(`COLS.slice(0,5).map(c=>S.lista(c).length).join()`), '0,0,0,0,0'); ok('exemplos apagados por completo');

  } else if (qual === 'nuvem') {
  // Banco da nuvem (simulado): só grava depois da leitura confirmada
  const q = await cx.newPage(); olhar(q); await q.addInitScript(() => {
    const m = {}, ou = {}; window.__m = m; window.__atraso = true; const col = c => m[c] ||= {}, sn = (c, k) => ({ docs: Object.entries(col(c)).map(([id, d]) => ({ id, exists: true, data: () => Object.freeze({ ...d }) })), metadata: { fromCache: k } }), av = c => (ou[c] || []).forEach(f => f(sn(c, false)));
    window.__soltar = () => { window.__atraso = false; Object.keys(ou).forEach(av); };
    const db = { collection: c => ({ onSnapshot(f) { (ou[c] ||= []).push(f); setTimeout(() => f(sn(c, true))); return () => { }; } }), doc: q => { const [c, id] = q.split('/'); return { async set(d) { col(c)[id] = d; av(c); }, async update(d) { if (!col(c)[id]) throw { code: 'invalid_argument' }; Object.assign(col(c)[id], d); av(c); }, async delete() { delete col(c)[id]; av(c); } }; } };
    window.claude = { use: async n => n === 'db' ? db : null };
  });
  await q.goto(url); await q.waitForTimeout(200); await q.click('[data-a=adicionar]'); await q.click('[data-a=troca][data-id=contato]'); await q.fill('#c-nome', 'Beto Nuvem'); await q.click('#pl-form [type=submit]'); await q.waitForTimeout(100); assert.equal(await q.evaluate(() => Object.keys(__m.contatos || {}).length), 0);
  await q.evaluate(() => __soltar()); await q.click('#pl-form [type=submit]'); await q.waitForTimeout(150); assert.equal(await q.evaluate(() => Object.values(__m.contatos)[0].nome), 'Beto Nuvem'); assert.equal(await q.evaluate(() => Object.keys(__m.config || {}).length), 0); ok('modo nuvem: não grava antes de ler, nem cria configuração sozinho');
  }
  assert.deepEqual(erros, []); await b.close();
}
Promise.all(['repertorio', 'fluxo', 'telas', 'nuvem'].map(parte)).then(() => console.log('\nTudo certo.')).catch(e => { console.error(e); process.exit(1); });
