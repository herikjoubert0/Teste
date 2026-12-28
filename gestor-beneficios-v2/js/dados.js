// Armazenamento. Publicado no Claude: banco da página (sincroniza entre aparelhos).
// Aberto direto do computador: localStorage deste navegador.
const COLS = ['contatos', 'casos', 'tarefas', 'lancamentos', 'modelos', 'config'];
const S = {
  modo: null, db: null, d: Object.fromEntries(COLS.map(c => [c, new Map()])), pronto: new Set(), fila: new Map(), mudou: () => { }, erro: null,
  lista(c) { return [...this.d[c].values()]; },
  um(c, id) { return this.d[c].get(id); },
  get prontos() { return COLS.every(c => this.pronto.has(c)); },

  async iniciar(aoMudar, aoAvisar) {
    this.mudou = aoMudar;
    if (!window.claude?.use) return this.iniciarLocal(aoAvisar);
    this.modo = 'nuvem';
    const relogio = setTimeout(() => aoAvisar('Ainda não consegui falar com o banco de dados. Os dados podem demorar ou estar desatualizados.'), 10000);
    const db = await window.claude.use('db').catch(() => null);
    if (!db) { clearTimeout(relogio); this.erro = 'O banco de dados não está disponível nesta visualização. Entre na sua conta do Claude e abra a página de novo.'; aoAvisar(this.erro); aoMudar(); return; }
    this.db = db;
    for (const c of COLS) db.collection(c).onSnapshot(sn => {
      this.d[c] = new Map(sn.docs.map(x => [x.id, { ...x.data(), id: x.id }]));
      if (!sn.metadata.fromCache) { this.pronto.add(c); if (this.prontos) { clearTimeout(relogio); aoAvisar(''); } }
      this.mudou();
    }, () => { clearTimeout(relogio); this.erro = 'A conexão com o banco de dados foi encerrada. Recarregue a página antes de continuar.'; aoAvisar(this.erro); this.mudou(); });
  },
  iniciarLocal(aoAvisar) {
    this.modo = 'local';
    const ler = () => { for (const c of COLS) { let l = []; try { l = JSON.parse(localStorage.getItem('gb2-dados-' + c) || '[]'); } catch { } this.d[c] = new Map(l.map(x => [x.id, x])); this.pronto.add(c); } };
    ler();
    addEventListener('storage', ev => { if (ev.key?.startsWith('gb2-dados-')) { ler(); this.mudou(); } });
    const bk = lembrar('backup'); if (!bk || entre(bk, hoje()) > 7) aoAvisar('Os dados ficam só neste navegador. Baixe um backup com frequência em Configurações.');
    this.mudou();
  },
  // Uma gravação por vez em cada documento.
  gravar(c, id, op) {
    if (this.erro) return Promise.reject(new Error(this.erro));
    if (!this.pronto.has(c)) return Promise.reject(new Error('Espere os dados terminarem de carregar.'));
    const k = c + '/' + id, p = (this.fila.get(k) || Promise.resolve()).catch(() => { }).then(op);
    this.fila.set(k, p);
    p.finally(() => { if (this.fila.get(k) === p) this.fila.delete(k); }).catch(() => { });
    return p.catch(er => { throw new Error(er?.code === 'quota_exceeded' ? 'O banco de dados está cheio. Apague registros antigos.' : er?.code === 'invalid_argument' ? 'Não foi possível salvar: sem permissão ou registro grande demais.' : (er?.code ? 'Não foi possível salvar. Tente de novo.' : er.message)); });
  },
  salvarLocal(c) { try { localStorage.setItem('gb2-dados-' + c, JSON.stringify(this.lista(c))); } catch { throw new Error('Este navegador não deixou salvar (sem espaço ou bloqueado).'); } this.mudou(); },
  put(c, o) {
    const x = JSON.parse(JSON.stringify(o)); x.id ||= uid();
    return this.gravar(c, x.id, () => { if (this.db) return this.db.doc(`${c}/${x.id}`).set(x); this.d[c].set(x.id, x); this.salvarLocal(c); }).then(() => x);
  },
  patch(c, id, o) {
    const x = JSON.parse(JSON.stringify(o));
    return this.gravar(c, id, () => { if (this.db) return this.db.doc(`${c}/${id}`).update(x); this.d[c].set(id, { ...this.d[c].get(id), ...x }); this.salvarLocal(c); });
  },
  del(c, id) { return this.gravar(c, id, () => { if (this.db) return this.db.doc(`${c}/${id}`).delete(); this.d[c].delete(id); this.salvarLocal(c); }); },
  cfgPatch(o) { return this.um('config', 'geral') ? this.patch('config', 'geral', o) : this.put('config', { id: 'geral', ...o }); },
};
const cfg = () => ({ ...PADRAO, ...(S.um('config', 'geral') || {}) });

// Consultas usadas em várias telas
const etapaDe = id => cfg().etapas.find(x => x.id === id) || { id, fase: 'atendimento', nome: 'Sem etapa', limite: 0 };
const faseDe = c => etapaDe(c.etapa).fase;
const usuario = id => cfg().usuarios.find(u => u.id === id)?.nome || 'Sem responsável';
const servico = id => (String(id).startsWith('rep:') ? BEN.get(id.slice(4))?.nome : '') || cfg().servicos.find(x => x.id === id)?.nome || 'Pedido ao INSS';
const cliente = c => S.um('contatos', c?.clienteId)?.nome || 'Cliente não encontrado';
const euId = () => { const u = cfg().usuarios, g = lembrar('eu'); return u.some(x => x.id === g) ? g : u[0]?.id; };
const parado = c => entre(mesDe(c.desde) ? c.desde : hoje(), hoje());
const estagnado = c => { const l = etapaDe(c.etapa).limite; return l > 0 && parado(c) > l; };
const limiteDe = x => [x.data, x.fatal].filter(Boolean).sort()[0] || '';
const situacao = x => x.status === 'feita' ? 'feita' : !limiteDe(x) ? 'semdata' : limiteDe(x) < hoje() ? 'atrasada' : limiteDe(x) === hoje() ? 'hoje' : 'futura';
const pendentes = () => S.lista('tarefas').filter(x => x.status !== 'feita');
const ordemTarefa = (a, b) => (limiteDe(a) || '9').localeCompare(limiteDe(b) || '9') || (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0) || (b.importante ? 1 : 0) - (a.importante ? 1 : 0);

// Regras de negócio
async function moverCaso(id, etapa) {
  const c = S.um('casos', id); if (!c || c.etapa === etapa) return;
  const de = faseDe(c), para = etapaDe(etapa), o = { etapa, desde: hoje(), hist: [...(c.hist || []), { etapa, d: hoje(), por: euId() }].slice(-200) };
  if (de === 'atendimento' && !['atendimento', 'arquivo'].includes(para.fase) && !c.fechamento) o.fechamento = hoje();
  if (para.fase === 'arquivo') o.arquivadoEm = hoje(); else if (c.arquivadoEm) o.arquivadoEm = '';
  await S.patch('casos', id, o);
  const criadas = para.fluxo ? await aplicarFluxo(para.fluxo, id, c.responsavel) : [];
  return { antes: c, criadas };
}
async function aplicarFluxo(fid, casoId, resp) {
  const f = cfg().fluxos.find(x => x.id === fid); if (!f) return [];
  const c = S.um('casos', casoId), feitas = [];
  for (const p of f.passos) {
    const tp = cfg().tipos.find(x => x.id === p.tipo) || { nome: 'Tarefa', pontos: 0 };
    feitas.push(await S.put('tarefas', { titulo: tp.nome, tipo: p.tipo, pontos: tp.pontos, casoId, contatoId: c?.clienteId || '', resp: p.resp || resp || euId(), por: euId(), data: p.dias === '' || p.dias == null ? '' : maisUteis(hoje(), p.dias), fatal: '', status: 'afazer', fluxo: f.nome, criado: hoje(), coment: [] }));
  }
  return feitas;
}
const andar = (id, tipo, txt, d = hoje()) => S.patch('casos', id, { andamentos: [...(S.um('casos', id)?.andamentos || []), { id: uid(), d, tipo, txt, por: euId() }] });
