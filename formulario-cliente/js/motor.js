// Motor do repertório: testa regras, dá nota de encaixe e estima a força do pedido.
// Puro (sem tela), para poder ser testado no Node.
const Motor = (() => {
  const EMPREGADO = ['clt', 'domestico', 'avulso', 'mei', 'autonomo', 'servidor', 'rural_empregado', 'rural_familia'];
  // Acontecimentos: quem os vive costuma contar logo. Sem informação, o benefício que depende deles desce na lista.
  const EVENTO = new Set('maternidade incapacidade deficiencia impedimento_2anos dias_afastado acidente sequela precisa_ajuda morte falecido_segurado parentesco preso preso_fechado anos_rural rural_agora anos_professor anos_professor_reforma anos_especial anos_especial_ate_reforma tipo_especial erro_cnis abaixo_minimo trabalhou_sem_pagar regime_proprio resultado_pedido desconto_associacao quem_recebe beneficio_atual ultima_resposta nexo_trabalho bpc_situacao bpc_ogmo_anos beneficio_nao_recebido feminicidio filhos_menores14 anos_recebendo mat_internacao pat_evento_2027 uso_tempo_rural tipo_rural'.split(' '));
  // Completa o que dá para deduzir das respostas, sem apagar o que foi respondido.
  function completar(r) {
    const x = { ...r }; for (const k in x) if (x[k] === '' || x[k] === undefined) x[k] = null;
    if (x.meses_sem_contribuir == null && EMPREGADO.includes(x.trabalho) && x.trabalho !== 'rural_familia') x.meses_sem_contribuir = 0;
    if (x.rural_agora == null && ['rural_familia', 'rural_empregado'].includes(x.trabalho)) x.rural_agora = true;
    if (x.idade != null && x.tempo_contribuicao != null) x.pontos = x.idade + x.tempo_contribuicao;
    return x;
  }
  const valorDe = (n, par) => n && typeof n === 'object' && !Array.isArray(n) ? (par?.[n.param] == null ? null : par[n.param] * (n.x ?? 1)) : n;
  // Lógica de três valores: true, false ou null (não sei).
  function testar(g, r, par) {
    if (!g) return null;
    if (g.todas) { const l = g.todas.map(k => testar(k, r, par)); return l.includes(false) ? false : l.includes(null) ? null : true; }
    if (g.alguma) { const l = g.alguma.map(k => testar(k, r, par)); return l.includes(true) ? true : l.includes(null) ? null : false; }
    if (g.nao) { const v = testar(g.nao, r, par); return v === null ? null : !v; }
    const a = r[g.v], b = valorDe(g.n, par); if (a == null || a === 'nao_sei' || b == null) return null;
    switch (g.op) { case '==': return a === b; case '!=': return a !== b; case '>=': return a >= b; case '<=': return a <= b; case '>': return a > b; case '<': return a < b; case 'em': return b.includes(a); }
    return null;
  }
  const variaveis = (g, s = new Set()) => { if (g) { if (g.v) s.add(g.v); (g.todas || g.alguma || (g.nao ? [g.nao] : [])).forEach(k => variaveis(k, s)); } return s; };
  // Só as variáveis que ainda podem mudar o resultado da regra.
  function emAberto(g, r, par, s = new Set()) {
    if (!g || testar(g, r, par) !== null) return s;
    if (g.v) { if (r[g.v] == null) s.add(g.v); } else (g.todas || g.alguma || [g.nao]).forEach(k => emAberto(k, r, par, s)); return s;
  }
  function encaixe(b, resp, par) {
    const e = avaliar(b, resp, par);
    // Gestante: muitos pedidos só abrem com o parto. Mostra como "quando nascer", não como negado.
    if (e.falhou && resp.maternidade === 'gestante') { const f = avaliar(b, { ...resp, maternidade: 'parto', maternidade_meses: 0 }, par), eleg = b.requisitos.some(q => variaveis(q.regra).has('maternidade')); if (eleg && !f.falhou) return { ...f, futuro: 'Só quando o bebê nascer' }; }
    return e;
  }
  function avaliar(b, resp, par) {
    const r = completar(resp), sinal = b.requisitos.some(q => q.regra && testar(q.regra, r, par) === true && [...variaveis(q.regra)].some(k => EVENTO.has(k) && r[k] != null && r[k] !== false && r[k] !== 'nao' && r[k] !== 0)); let peso = 0, ganho = 0, sabidos = 0, falhou = false, semSinal = false; const itens = [], faltam = new Set();
    for (const q of b.requisitos) {
      const v = q.regra ? testar(q.regra, r, par) : null; itens.push({ ...q, v, manual: !q.regra }); if (!q.regra) continue;
      const p = q.peso === 'eliminatorio' ? 3 : 1; peso += p; if (v === true) { ganho += p; sabidos += p; } else if (v === false) { sabidos += p; if (q.peso === 'eliminatorio') falhou = true; } else { const ab = emAberto(q.regra, r, par), ev = !sinal && [...ab].some(k => EVENTO.has(k)); ganho += p * (ev ? 0.1 : 0.4); if (ev && q.peso === 'eliminatorio') semSinal = true; ab.forEach(k => faltam.add(k)); }
    }
    let nota = peso ? ganho / peso * 10 : 5; if (falhou) nota = Math.min(nota * 0.25, 2); else if (semSinal) nota *= 0.7;
    return { nota: Math.round(nota * 10) / 10, falhou, semSinal, completo: peso > 0 && sabidos === peso, sabidos: peso ? sabidos / peso : 0, itens, faltam: [...faltam] };
  }
  const FORCA = { forte: 1, media: 0.75, fraca: 0.45 };
  // marc: { idDoDocumento: índiceDaVariação ou -1 (tem, sem dizer qual) }
  function forca(b, marc, resp, par) {
    const r = completar(resp || {}), g = { obrigatorio: [0, 0], recomendado: [0, 0], opcional: [0, 0] }, faltam = [];
    for (const d of b.documentos) {
      if (d.quando && testar(d.quando, r, par) === false) continue;
      const tem = marc[d.id] !== undefined, f = tem ? (FORCA[d.variacoes[marc[d.id]]?.forca] ?? 0.8) : 0; g[d.nivel][1]++; g[d.nivel][0] += f; if (!tem && d.nivel === 'obrigatorio') faltam.push(d);
    }
    const fr = k => g[k][1] ? g[k][0] / g[k][1] : null, ob = fr('obrigatorio') ?? 1, re = fr('recomendado'), op = fr('opcional');
    let p = faltam.length ? ob * 45 : 43 + ob * 20 + (re ?? ob) * 22 + (op ?? re ?? ob) * 10;
    const falha = b.requisitos.filter(q => q.peso === 'eliminatorio' && q.regra && testar(q.regra, r, par) === false); if (falha.length) p = Math.min(p, 10);
    p = Math.round(p); return { p, nome: falha.length ? 'Não preenche requisito' : faltam.length ? (p ? 'Incompleto' : 'Sem documentos') : p < 55 ? 'Fraca' : p < 75 ? 'Normal' : p < 88 ? 'Boa' : 'Alta', cor: falha.length || faltam.length ? 'r' : p < 75 ? 'y' : 'g', faltam, falha };
  }
  // Pergunta que mais ajuda a decidir entre os benefícios ainda possíveis.
  function proxima(lista, resp, par, visivel = () => true) {
    const c = {}; for (const b of lista) { const e = encaixe(b, resp, par); if (e.falhou) continue; e.faltam.forEach(v => c[v] = (c[v] || 0) + 1 + e.nota / 10); }
    return Object.entries(c).filter(([v]) => v !== 'pontos' && visivel(v)).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  }
  return { completar, testar, variaveis, encaixe, forca, proxima };
})();
if (typeof module !== 'undefined') module.exports = Motor;
