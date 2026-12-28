// Utilidades: texto, datas, dinheiro.
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const soma = (l, f) => l.reduce((a, x) => a + (Number(f(x)) || 0), 0);
const urlOk = u => /^https:\/\//i.test(u || '');

// Datas são sempre texto "AAAA-MM-DD" no fuso local (nunca toISOString).
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const hoje = () => iso(new Date());
const agora = () => { const d = new Date(); return `${iso(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const maisDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const entre = (a, b) => Math.round((deIso(b) - deIso(a)) / 864e5);
const br = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '';
const mesDe = s => (s || '').slice(0, 7);
const maisMeses = (m, n) => { const [a, b] = m.split('-').map(Number); return iso(new Date(a, b - 1 + n, 1)).slice(0, 7); };
// Mesmo dia do mês seguinte, limitado ao último dia (31/01 -> 28/02).
const mesmoDia = (s, n) => { const m = maisMeses(mesDe(s), n), [a, b] = m.split('-').map(Number); return `${m}-${String(Math.min(+s.slice(8), new Date(a, b, 0).getDate())).padStart(2, '0')}`; };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesNome = m => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
const extenso = s => s ? `${+s.slice(8)} de ${MESES[+s.slice(5, 7) - 1]} de ${s.slice(0, 4)}` : '';

// Feriados nacionais, para contar dias úteis nos fluxos.
const feriados = {};
function ehFeriado(s) {
  const a = +s.slice(0, 4);
  if (!feriados[a]) {
    const c = Math.floor(a / 100), g = a % 19, h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44);
    const pascoa = iso(new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)));
    feriados[a] = new Set(['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'].map(x => `${a}-${x}`).concat(maisDias(pascoa, -2)));
  }
  return feriados[a].has(s);
}
const ehUtil = s => ![0, 6].includes(deIso(s).getDay()) && !ehFeriado(s);
function maisUteis(s, n) { let k = Number(n) || 0; while (k > 0 || !ehUtil(s)) { s = maisDias(s, 1); if (k > 0 && ehUtil(s)) k--; } return s; }

const reais = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Aceita "1.234,56", "1234.56" e "1.500" (mil e quinhentos).
function numero(t) {
  t = String(t ?? '').replace(/[^\d.,-]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return Math.round((parseFloat(t) || 0) * 100) / 100;
}
const digitos = s => String(s ?? '').replace(/\D/g, '');
function cpfOk(s) {
  const c = digitos(s); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  return [9, 10].every(n => { let t = 0; for (let i = 0; i < n; i++) t += +c[i] * (n + 1 - i); return (t * 10 % 11) % 10 === +c[n]; });
}
const cpfFmt = s => { const c = digitos(s); return c.length === 11 ? c.replace(/(...)(...)(...)(..)/, '$1.$2.$3-$4') : (s || ''); };
const idade = n => { if (!n) return null; const h = hoje(); return +h.slice(0, 4) - +n.slice(0, 4) - (h.slice(5) < n.slice(5) ? 1 : 0); };

const lembrar = (k, v) => { try { if (v === undefined) return localStorage.getItem('gb2-' + k); localStorage.setItem('gb2-' + k, v); } catch { } return null; };

// Busca que entende ditado: ignora acento, pontuação, plural simples e palavras soltas; aceita qualquer ordem.
const VAZIAS = new Set('de da do das dos para pra com por quero preciso ver um uma os as no na em meu minha'.split(' '));
const SINON = { roca: ['rural', 'roca', 'terra'], sitio: ['rural', 'terra', 'sitio'], encostado: ['incapacidade', 'doenca'], encostada: ['incapacidade', 'doenca'], loas: ['bpc', 'loas'], bpc: ['bpc', 'loas'], licenca: ['salario maternidade', 'licenca'], gestante: ['gestante', 'gravida', 'maternidade'], gravida: ['gestante', 'gravida', 'maternidade'], viuva: ['pensao', 'viuva'], viuvo: ['pensao', 'viuvo'], invalidez: ['invalidez', 'incapacidade permanente'], preso: ['reclusao', 'preso'], autista: ['autis', 'deficiencia'], autismo: ['autis', 'deficiencia'] };
const _pl = new Map(), plano = s => { s = String(s ?? ''); let t = _pl.get(s); if (t === undefined) { t = ' ' + norm(s).replace(/[^a-z0-9]+/g, ' ').trim() + ' '; if (_pl.size > 20000) _pl.clear(); _pl.set(s, t); } return t; };
const singular = p => p.length < 5 ? p : /oes$/.test(p) ? p.slice(0, -3) + 'a' : /ais$/.test(p) ? p.slice(0, -2) : p.replace(/s$/, '');
const termos = q => plano(q).trim().split(' ').filter(p => p.length > 1 && !VAZIAS.has(p)).map(p => SINON[p] || SINON[singular(p)] || [singular(p)]);
const casa = (ts, txt) => { const t = plano(txt); return ts.every(a => a.some(p => t.includes(p))); };
const achou = (q, ...v) => { const t = termos(q); return t.length ? casa(t, v.join(' ')) : !plano(q).trim(); };
