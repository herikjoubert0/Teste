// Gera js/perguntas.js a partir do repertório do sistema. Rodar: node gerar.js
const fs = require('fs'), path = require('path'); global.window = {}; eval(fs.readFileSync(path.join(__dirname, '../gestor-beneficios-v2/js/repertorio.js'), 'utf8'));
const { formularios: F, areas, parametros } = window.REP;
// Perguntas delicadas ou técnicas demais para mandar por link: continuam só no sistema.
const FORA = new Set(['condenado_morte', 'preso_faccao', 'pat_impedimento', 'preso_fechado_segurado', 'materia_medica', 'area_modulos', 'epi_eficaz', 'tipo_especial', 'uso_tempo_rural', 'dias_documental']);
const PUB = { maternidade: 'Gravidez, bebê ou adoção', incapacidade: 'Doença ou acidente', bpc: 'Idoso ou pessoa com deficiência', aposentadorias: 'Aposentadoria', rural: 'Trabalho na roça ou na pesca', dependentes: 'Familiar que morreu ou está preso' };
const fs1 = F.formularios.map(f => ({ id: 'f-' + f.id, nome: f.nome, perguntas: f.perguntas }));
for (const [k, nome] of Object.entries(PUB)) { const bs = areas.find(a => a.area === k).beneficios.map(b => b.id), n = {}; F.formularios.filter(f => f.id !== 'completo' && f.beneficios.some(b => bs.includes(b))).forEach(f => f.perguntas.forEach(q => n[q] = (n[q] || 0) + 1)); fs1.push({ id: 't-' + k, nome, perguntas: F.perguntas.map(q => q.id).filter(q => n[q] >= Math.max(1, bs.length * .3)) }); }
fs1.forEach(f => f.perguntas = f.perguntas.filter(q => !FORA.has(q)));
fs.writeFileSync(path.join(__dirname, 'js/perguntas.js'), '// Gerado por gerar.js. Não edite aqui.\nwindow.FORM = ' + JSON.stringify({ parametros, secoes: F.secoes, perguntas: F.perguntas.filter(q => !FORA.has(q.id)), formularios: fs1 }, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + ';\n');
console.log(fs1.length, 'formulários', fs1.filter(f => !f.perguntas.length).map(f => f.id));
