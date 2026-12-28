// node conhecimento/validar.js [area ...]  (sem área: confere todas)
const fs = require('fs'), path = require('path'), dir = __dirname;
const VARS = {}; for (const l of fs.readFileSync(path.join(dir, 'PADRAO.md'), 'utf8').split('\n')) { const m = l.match(/^\| ([a-z_0-9]+) \| (.*) \|$/); if (m && m[1] !== 'id') VARS[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]); }
const PARAMS = 'salario_minimo teto baixa_renda pontos_mulher pontos_homem idade_min_mulher idade_min_homem pontos_prof_mulher pontos_prof_homem idade_prof_mulher idade_prof_homem'.split(' ');
const areas = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.json') && !['parametros.json', 'formularios.json'].includes(f)).map(f => f.slice(0, -5));
let total = 0; const ids = {};
for (const a of areas) {
  const er = [], e = m => er.push(m); let j; try { j = JSON.parse(fs.readFileSync(path.join(dir, a + '.json'), 'utf8')); } catch (x) { console.log(`${a}: ${x.message}`); total++; continue; }
  const vars = { ...VARS }; (j.perguntasExtras || []).forEach(q => { if (!/^[a-z][a-z0-9_]*$/.test(q.id || '')) e(`pergunta id inválido ${q.id}`); if (VARS[q.id]) e(`pergunta ${q.id} já existe no padrão`); if (!['sim_nao', 'numero', 'opcao'].includes(q.tipo)) e(`pergunta ${q.id}: tipo`); if (q.tipo === 'opcao' && !(q.opcoes?.length && q.opcoes.every(o => Array.isArray(o) && o.length === 2))) e(`pergunta ${q.id}: opcoes [[valor,rotulo]]`); vars[q.id] = q.tipo === 'opcao' ? (q.opcoes || []).map(o => o[0]) : []; });
  const regra = (r, w) => { if (r === null) return; if (!r || typeof r !== 'object') return e(`${w}: regra inválida`); const k = r.todas || r.alguma; if (k) return Array.isArray(k) && k.length ? k.forEach(x => regra(x, w)) : e(`${w}: lista vazia`); if (r.nao) return regra(r.nao, w); if (!(r.v in vars)) return e(`${w}: variável ${r.v} não existe`); if (!['==', '!=', '>=', '<=', '>', '<', 'em'].includes(r.op)) return e(`${w}: op ${r.op}`); if (r.n && r.n.param) { if (!PARAMS.includes(r.n.param)) e(`${w}: parâmetro ${r.n.param}`); return; } if (r.op === 'em' && !Array.isArray(r.n)) return e(`${w}: "em" pede lista`); if (vars[r.v].length) [].concat(r.n).forEach(x => vars[r.v].includes(x) || e(`${w}: valor ${x} não existe em ${r.v}`)); else if ([].concat(r.n).some(x => !['number', 'boolean'].includes(typeof x))) e(`${w}: valor de ${r.v}`); };
  if (j.area !== a) e('area diferente do nome do arquivo'); if (!j.beneficios?.length) e('sem beneficios');
  for (const b of j.beneficios || []) {
    const w = b.id; if (!/^[a-z0-9-]+$/.test(b.id || '')) e(`id ${b.id}`); if (ids[b.id]) e(`id repetido ${b.id}`); ids[b.id] = 1;
    for (const k of ['nome', 'resumo', 'valor', 'duracao', 'comoPedir']) if (typeof b[k] !== 'string' || !b[k]) e(`${w}: falta ${k}`);
    for (const k of ['quem', 'requisitos', 'documentos', 'reforcam', 'negativas', 'cenarios', 'duvidas', 'fontes']) if (!Array.isArray(b[k]) || !b[k].length) e(`${w}: falta ${k}`);
    const vistos = new Set(); const conf = x => ['confirmado', 'conferir'].includes(x);
    (b.requisitos || []).forEach(r => { if (!r.id || !r.texto || !r.seNao) e(`${w}/${r.id}: requisito incompleto`); if (vistos.has('r' + r.id)) e(`${w}/${r.id} repetido`); vistos.add('r' + r.id); if (!['eliminatorio', 'importante'].includes(r.peso)) e(`${w}/${r.id}: peso`); if (!conf(r.confianca)) e(`${w}/${r.id}: confianca`); if (r.regra === undefined) e(`${w}/${r.id}: regra ausente`); else regra(r.regra, `${w}/${r.id}`); });
    (b.documentos || []).forEach(d => { if (!d.id || !d.nome || !d.paraQue) e(`${w}/${d.id}: documento incompleto`); if (vistos.has('d' + d.id)) e(`${w}/${d.id} repetido`); vistos.add('d' + d.id); if (!['obrigatorio', 'recomendado', 'opcional'].includes(d.nivel)) e(`${w}/${d.id}: nivel`); if (!conf(d.confianca)) e(`${w}/${d.id}: confianca`); if (!d.variacoes?.length) e(`${w}/${d.id}: sem variacoes`); (d.variacoes || []).forEach(v => { if (!v.nome || !['forte', 'media', 'fraca'].includes(v.forca)) e(`${w}/${d.id}: variação`); }); regra(d.quando ?? null, `${w}/${d.id}`); });
    if (!(b.documentos || []).some(d => d.nivel === 'obrigatorio')) e(`${w}: nenhum obrigatório`);
    (b.duvidas || []).forEach(d => { if (!d.p || !d.r || !conf(d.confianca)) e(`${w}: dúvida incompleta`); }); (b.fontes || []).forEach(f => { if (!/^https?:\/\//.test(f.url || '')) e(`${w}: fonte sem url`); });
  }
  if (!fs.existsSync(path.join(dir, 'relatorios', a + '.md'))) e('falta o relatório .md');
  console.log(er.length ? `${a}: ${er.length} problema(s)\n  ${er.slice(0, 40).join('\n  ')}` : `${a}: ok, ${j.beneficios.length} benefícios, ${j.beneficios.reduce((n, b) => n + b.documentos.length, 0)} documentos`); total += er.length;
}
process.exit(total ? 1 : 0);
