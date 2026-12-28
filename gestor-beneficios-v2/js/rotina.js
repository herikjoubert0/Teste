// Rotina do dia: fila calculada, mensagens prontas e contas de prazo. Sem tela, para poder ser testado no Node.
const Rotina = (() => {
  const dig = s => String(s ?? '').replace(/\D/g, ''), primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';
  // Decide pelo tamanho, porque 55 também é DDD.
  function fone(t) { const d = dig(t).replace(/^0+/, ''); return d.length === 10 || d.length === 11 ? '55' + d : (d.length === 12 || d.length === 13) && d.startsWith('55') ? d : ''; }
  const antesUtil = d => { while (!ehUtil(d)) d = maisDias(d, -1); return d; };
  // Exigência: 30 dias corridos da ciência. Em dia sem expediente, a data segura é o dia útil anterior.
  const datasExigencia = ciencia => ({ limite: maisDias(ciencia, 30), seguro: antesUtil(maisDias(ciencia, 30)), cliente: antesUtil(maisDias(ciencia, 10)), envio: antesUtil(maisDias(ciencia, 20)) });
  // Data para o cliente entregar. Se a ideal já passou, usa a mais próxima que ainda dá tempo.
  const entrega = (ex, h) => [ex.cliente, ex.envio, antesUtil(maisDias(ex.limite, -2)), ex.limite].find(d => d >= h) || ex.limite;
  const MSGS = [
    ['primeiro', 'Primeiro contato', 'Oi, {nome}! Aqui é {eu}, da {empresa}. Recebi seu contato sobre o INSS. Posso fazer algumas perguntas rápidas para ver o que se aplica ao seu caso?'],
    ['retorno', 'Retomar a conversa', 'Oi, {nome}! Ficamos de continuar a conversa sobre o seu pedido no INSS. Ainda quer ver isso? Se preferir outro horário, me diga qual.'],
    ['docs', 'Pedir documentos', 'Oi, {nome}! Para o seu pedido, falta me mandar:\n{lista}\nPode ser foto, com a folha inteira aparecendo e sem reflexo. Se não tiver algum, me avise que vemos outro que sirva.'],
    ['refazer', 'Pedir de novo', 'Oi, {nome}! Recebi, obrigado. Só isto precisa vir de novo:\n{lista}\nPode ser foto, com a folha inteira aparecendo e sem reflexo.'],
    ['recebi', 'Documentos completos', 'Oi, {nome}! Conferi tudo e seus documentos estão completos. O próximo passo é enviar o pedido ao INSS. Aviso quando estiver feito.'],
    ['protocolo', 'Pedido enviado', 'Oi, {nome}! Seu pedido foi enviado ao INSS em {data}. Protocolo: {protocolo}. Isso confirma a entrega, ainda não é a resposta. Vou acompanhar e te aviso de qualquer mudança.'],
    ['semnovidade', 'Sem novidade', 'Oi, {nome}! Conferi seu pedido em {data} e ele continua em análise. Não precisa fazer nada agora.'],
    ['exigencia', 'INSS pediu mais coisas', 'Oi, {nome}! O INSS pediu mais informações para continuar. Preciso de você até {data}:\n{lista}\nÉ importante não passar dessa data. Consegue?'],
    ['pericia', 'Perícia marcada', 'Oi, {nome}! Sua avaliação no INSS foi marcada: {data}, às {hora}, em {local}. Leve documento com foto e os originais dos papéis ligados ao pedido. Pode confirmar que vai?'],
    ['pericia1', 'Lembrar da perícia', 'Oi, {nome}! Lembrete da sua avaliação no INSS: {data}, às {hora}, em {local}. Se acontecer algum problema, me avise antes do horário.'],
    ['periciadepois', 'Como foi a perícia', 'Oi, {nome}! Como foi no INSS? Conseguiu ser atendido?'],
    ['concedido', 'Benefício aprovado', 'Oi, {nome}! Boa notícia: o INSS aprovou seu pedido. Vou conferir as datas e o valor e te explico os próximos passos.'],
    ['negado', 'Pedido negado', 'Oi, {nome}. O INSS respondeu e, desta vez, negou o pedido. Vou ler o motivo e te digo quais são os caminhos.'],
    ['parcela', 'Lembrar pagamento', 'Oi, {nome}! Lembrete: a parcela de {valor} vence em {data}.'],
    ['atraso', 'Pagamento em atraso', 'Oi, {nome}! Não localizei o pagamento de {valor}, que venceu em {data}. Se já pagou, me mande o comprovante, por favor. Se precisar combinar outra data, me avise.'],
  ].map(([id, nome, texto]) => ({ id, nome, texto }));
  // Troca os campos e devolve também os que ficaram sem valor.
  function montar(texto, dados) { const faltam = []; return { texto: texto.replace(/\{(\w+)\}/g, (m, k) => { if (dados[k]) return dados[k]; if (!faltam.includes(k)) faltam.push(k); return m; }), faltam }; }
  const link = (tel, texto) => fone(tel) ? `https://wa.me/${fone(tel)}?text=${encodeURIComponent(texto)}` : '';

  // Situação de cada documento. "ok" continua valendo para a barra: só "certo" conta.
  const SIT = [['', 'Não pedi'], ['pedi', 'Pedi'], ['chegou', 'Chegou, conferir'], ['refazer', 'Refazer'], ['certo', 'Certo'], ['naotem', 'Cliente não tem']];
  const sitDoc = d => d.ok ? 'certo' : d.st === 'certo' ? '' : d.st || '';
  const cadaQuantos = fase => fase === 'recurso' ? 15 : 7;
  const vistoEm = c => (c.andamentos || []).filter(a => !['obs', 'msg'].includes(a.tipo)).reduce((m, a) => a.d > m ? a.d : m, c.consultado || c.der || c.desde || c.criado);
  const msgEm = (c, id) => (c.andamentos || []).filter(a => a.tipo === 'msg' && (!id || a.modelo === id)).reduce((m, a) => a.d > m ? a.d : m, '');
  const ronda = (casos, fase, h) => casos.filter(c => ['inss', 'recurso'].includes(fase(c)) && c.etapa !== 'preparar' && c.protocolo).map(c => ({ c, visto: vistoEm(c), dias: entre(vistoEm(c), h), cada: cadaQuantos(fase(c)) })).sort((a, b) => b.dias / b.cada - a.dias / a.cada);
  const GRUPOS = [['vence', 'Não pode passar'], ['responder', 'Responder'], ['ronda', 'Conferir no Meu INSS'], ['documentos', 'Documentos'], ['avisar', 'Avisar clientes'], ['receber', 'Receber'], ['tarefas', 'Outras tarefas']];
  const diz = n => n < 0 ? `venceu há ${-n} ${n === -1 ? 'dia' : 'dias'}` : n === 0 ? 'é hoje' : n === 1 ? 'é amanhã' : `faltam ${n} dias`;

  // x: { hoje, eu, casos, contatos, tarefas, lancamentos, fase(c), limite(t) }. Nada aqui é gravado: some quando a causa some.
  function fila(x) {
    const h = x.hoje, out = [], ps = new Map(x.contatos.map(p => [p.id, p])), cs = new Map(x.casos.map(c => [c.id, c])), adiado = (r, k) => r?.avisos?.[k] && (r.avisos[k] === 'feito' || r.avisos[k] > h);
    const add = (g, chave, reg, col, o) => { if (o.fixo || !adiado(reg, chave)) out.push({ g, chave, col, id: reg.id, nome: ps.get(o.contatoId)?.nome || o.nome || '', ...o }); };
    const abertas = x.tarefas.filter(t => t.status !== 'feita'), usadas = new Set();
    for (const t of abertas) if (t.fatal && entre(h, t.fatal) <= 5) { usadas.add(t.id); const n = entre(h, t.fatal); add('vence', 'fatal:' + t.fatal, t, 'tarefas', { fixo: true, contatoId: t.contatoId || cs.get(t.casoId)?.clienteId, casoId: t.casoId, txt: `${t.titulo}: ${n < 0 ? "o prazo " : ""}${diz(n)}${n < 0 ? "" : ", prazo final"}`, ord: n, alerta: true, acao: t.casoId ? ['caso', t.casoId, 'Abrir caso'] : ['tarefa', t.id, 'Abrir'], tarefa: t.id }); }
    for (const c of x.casos) {
      const f = x.fase(c), ativo = f !== 'arquivo', base = { contatoId: c.clienteId, casoId: c.id }, p = ps.get(c.clienteId) || {}; if (!ativo) continue;
      const pe = c.pericia; if (pe?.d && !pe.situacao) {
        const n = entre(h, pe.d); abertas.filter(t => t.casoId === c.id && t.tipo === 'pericia').forEach(t => usadas.add(t.id));
        if (n < 0) add('vence', 'foi:' + pe.d, c, 'casos', { ...base, fixo: true, txt: `Perícia foi em ${br(pe.d)}: a pessoa compareceu?`, ord: n, alerta: true, acao: ['periciafoi', c.id, 'Responder'] });
        else if (n <= 1) add('vence', 'per:' + pe.d, c, 'casos', { ...base, fixo: msgEm(c, 'pericia1') < maisDias(pe.d, -1), txt: `Perícia ${n ? 'amanhã' : 'hoje'}${pe.h ? ' às ' + pe.h : ''}${pe.local ? ', ' + pe.local : ''}`, ord: n, alerta: true, acao: ['zap', c.id, 'Lembrar', 'pericia1'] });
        else if (!msgEm(c, 'pericia')) add('avisar', 'permarc:' + pe.d, c, 'casos', { ...base, txt: `Avisar da perícia em ${br(pe.d)}`, ord: n, acao: ['zap', c.id, 'Avisar', 'pericia'] });
        else if (n <= 7 && msgEm(c, 'pericia1') < maisDias(pe.d, -7)) add('avisar', 'per7:' + pe.d, c, 'casos', { ...base, txt: `Perícia em ${n} dias: lembrar e confirmar`, ord: n, acao: ['zap', c.id, 'Lembrar', 'pericia1'] });
      }
      const ex = c.exig; if (ex && !ex.enviada && (ex.itens || []).some(i => i.quem === 'cliente' && !i.ok) && msgEm(c, 'exigencia') < ex.ciencia) add('avisar', 'exig:' + ex.ciencia, c, 'casos', { ...base, txt: `Contar o que o INSS pediu. O cliente entrega até ${br(entrega(ex, h))}`, ord: entre(h, ex.cliente), acao: ['zap', c.id, 'Avisar', 'exigencia'] });
      if (f === 'atendimento' && !p.naoChamar) { const ult = [msgEm(c), p.ultimoContato || ''].sort().pop(); if (c.retorno ? c.retorno <= h : !ult) add('responder', c.retorno ? 'ret:' + c.retorno : 'novo', c, 'casos', { ...base, txt: c.retorno ? `Retorno marcado para ${c.retorno === h ? 'hoje' : br(c.retorno)}` : 'Contato novo, ainda sem resposta', ord: c.retorno ? -entre(c.retorno, h) : -100, acao: ['zap', c.id, 'Responder', c.retorno ? 'retorno' : 'primeiro'] }); }
      const ds = c.docs || [], ch = ds.filter(d => sitDoc(d) === 'chegou'), rf = ds.filter(d => sitDoc(d) === 'refazer'), pd = ds.filter(d => sitDoc(d) === 'pedi');
      if (ch.length) add('documentos', 'conf:' + ch.length, c, 'casos', { ...base, txt: `${ch.length} ${ch.length === 1 ? 'documento chegou' : 'documentos chegaram'}: conferir`, ord: 0, acao: ['casodocs', c.id, 'Conferir'] });
      else if (rf.some(d => !d.pedidoEm || d.pedidoEm < (d.refezEm || ''))) add('documentos', 'refaz', c, 'casos', { ...base, txt: `Pedir de novo: ${rf[0].t}`, ord: 1, acao: ['zap', c.id, 'Pedir', 'refazer'] });
      else if (pd.length) { const ult = pd.map(d => d.pedidoEm || h).sort().pop(), n = entre(ult, h); if (h >= maisUteis(ult, 3)) add('documentos', 'cobra:' + ult, c, 'casos', { ...base, txt: `Pedidos há ${n} dias e não chegaram: ${pd[0].t}${pd.length > 1 ? ` e mais ${pd.length - 1}` : ''}`, ord: 2 - n / 100, acao: ['zap', c.id, 'Cobrar', 'docs'] }); }
      else if (f === 'documentos' && ds.some(d => !sitDoc(d))) add('documentos', 'pede', c, 'casos', { ...base, txt: 'Documentos ainda não pedidos', ord: 3, acao: ['pedirdocs', c.id, 'Pedir'] });
      const dec = c.resultado && c.resultadoData && entre(c.resultadoData, h) <= 60 ? (c.resultado === 'Indeferido' ? 'negado' : 'concedido') : '';
      if (dec && msgEm(c, dec) < c.resultadoData) add('avisar', 'dec:' + c.resultadoData, c, 'casos', { ...base, txt: dec === 'negado' ? 'Contar que o pedido foi negado' : 'Contar que o benefício saiu', ord: -5, acao: ['zap', c.id, 'Avisar', dec] });
      else if (['inss', 'recurso'].includes(f) && c.protocolo) { const max = f === 'recurso' ? 30 : 15, ult = msgEm(c) || p.ultimoContato || c.der || c.criado, n = entre(ult, h); if (n >= max) add('avisar', 'noticia:' + ult, c, 'casos', { ...base, txt: `Sem notícia sua há ${n} dias`, ord: 50 - n / 100, acao: ['zap', c.id, 'Dar notícia', 'semnovidade'] }); }
      if (c.dcb && c.dcb >= h && entre(h, c.dcb) <= 15) add('vence', 'dcb:' + c.dcb, c, 'casos', { ...base, txt: `Benefício acaba em ${br(c.dcb)}: ver se pede prorrogação`, ord: entre(h, c.dcb), alerta: entre(h, c.dcb) <= 3, acao: ['caso', c.id, 'Abrir caso'] });
    }
    const comCaso = new Set(x.casos.map(c => c.clienteId));
    for (const p of x.contatos) if (!p.naoChamar && (!p.tipo || p.tipo === 'Cliente')) {
      if (p.retorno && p.retorno <= h) add('responder', 'ret:' + p.retorno, p, 'contatos', { contatoId: p.id, txt: p.retornoMotivo || 'Chegou a hora de falar de novo', ord: -entre(p.retorno, h), acao: ['zapcontato', p.id, 'Responder', 'retorno'] });
      else if (!p.retorno && !comCaso.has(p.id) && !p.ultimoContato && entre(p.criado || h, h) <= 30) add('responder', 'novo', p, 'contatos', { contatoId: p.id, txt: p.disse ? `Contato novo: ${p.disse}` : 'Contato novo, ainda sem resposta', ord: -100, acao: ['zapcontato', p.id, 'Responder', 'primeiro'] });
    }
    for (const l of x.lancamentos) if (l.tipo === 'receita' && !l.pago && !(l.prometido && l.prometido >= h) && entre(h, l.venc) <= 3) { const n = entre(h, l.venc), c = cs.get(l.casoId); add('receber', 'venc:' + l.venc, l, 'lancamentos', { contatoId: c?.clienteId, casoId: l.casoId, nome: ps.get(c?.clienteId)?.nome || l.desc, valor: l.valor, txt: n < 0 ? `venceu há ${-n} ${n === -1 ? 'dia' : 'dias'}` : n === 0 ? 'vence hoje' : `vence em ${n} ${n === 1 ? 'dia' : 'dias'}`, ord: n, alerta: n < 0, acao: ['quitar', l.id, 'Recebi'], zap: c && ['zap', c.id, n < 0 ? 'atraso' : 'parcela', l.id] }); }
    for (const t of abertas) if (!usadas.has(t.id) && t.resp === x.eu) { const d = x.limite(t); if (d && d <= h) add('tarefas', 'tar:' + d, t, 'tarefas', { contatoId: t.contatoId || cs.get(t.casoId)?.clienteId, casoId: t.casoId, txt: `${t.titulo}${d < h ? `, atrasada ${entre(d, h)} ${entre(d, h) === 1 ? 'dia' : 'dias'}` : t.hora ? ', às ' + t.hora : ''}`, ord: entre(h, d), alerta: d < h, acao: ['tarefa', t.id, 'Abrir'], tarefa: t.id }); }
    const rd = ronda(x.casos, x.fase, h).filter(r => r.dias >= r.cada);
    if (rd.length) out.push({ g: 'ronda', chave: 'ronda', nome: `${rd.length} ${rd.length === 1 ? 'pedido' : 'pedidos'} para conferir`, txt: `O mais antigo está há ${rd[0].dias} dias sem conferir`, ord: 0, alerta: rd[0].dias >= rd[0].cada * 1.5, acao: ['ronda', '', 'Começar a ronda'], soma: rd.length });
    return GRUPOS.map(([id, nome]) => { const l = out.filter(o => o.g === id).sort((a, b) => a.ord - b.ord), vistos = new Map(), r = []; for (const o of l) { const k = ['documentos', 'avisar'].includes(id) ? o.contatoId : 0; if (k && vistos.has(k)) { vistos.get(k).mais = (vistos.get(k).mais || 0) + 1; continue; } if (k) vistos.set(k, o); r.push(o); } return { id, nome, itens: r }; }).filter(g => g.itens.length);
  }
  return { fone, entrega, datasExigencia, antesUtil, MSGS, montar, link, SIT, sitDoc, vistoEm, ronda, fila, primeiro };
})();
if (typeof module !== 'undefined') module.exports = Rotina;
