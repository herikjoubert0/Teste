// node conhecimento/gerar.js -> junta o repertório em js/repertorio.js (funciona também com o arquivo aberto direto do computador)
const fs = require('fs'), p = require('path'), l = f => JSON.parse(fs.readFileSync(p.join(__dirname, f), 'utf8'));
const areas = fs.readdirSync(__dirname).filter(f => f.endsWith('.json') && !['parametros.json', 'formularios.json'].includes(f)).sort().map(l);
const s = 'window.REP=' + JSON.stringify({ areas, parametros: l('parametros.json'), formularios: l('formularios.json') }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ') + ';\n';
fs.writeFileSync(p.join(__dirname, '../js/repertorio.js'), '// Gerado por conhecimento/gerar.js. Não edite aqui.\n' + s); console.log(`${areas.length} áreas, ${Math.round(s.length / 1024)} KB`);
