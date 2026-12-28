// Modelos: campos automáticos, preenchimento e exportação para Word.
const CAMPOS = {
  Cliente: { 'cliente.nome': 'Nome', 'cliente.cpf': 'CPF', 'cliente.rg': 'RG', 'cliente.nascimento': 'Nascimento', 'cliente.nascimento_extenso': 'Nascimento por extenso', 'cliente.nacionalidade': 'Nacionalidade', 'cliente.estado_civil': 'Estado civil', 'cliente.profissao': 'Profissão', 'cliente.mae': 'Nome da mãe', 'cliente.nit': 'NIT/PIS', 'cliente.endereco': 'Endereço completo', 'cliente.cidade': 'Cidade', 'cliente.uf': 'UF', 'cliente.telefone': 'Telefone', 'cliente.email': 'E-mail', 'cliente.representante': 'Representante legal', 'cliente.representante_cpf': 'CPF do representante' },
  Caso: { 'caso.servico': 'Tipo de pedido', 'caso.protocolo': 'Protocolo', 'caso.nb': 'Número do benefício', 'caso.der': 'Data do requerimento', 'caso.honorarios': 'Valor cobrado', 'caso.forma_pagamento': 'Forma de pagamento', 'caso.responsavel': 'Responsável' },
  Empresa: { 'empresa.nome': 'Nome', 'empresa.cnpj': 'CNPJ', 'empresa.endereco': 'Endereço', 'empresa.cidade': 'Cidade', 'empresa.uf': 'UF', 'empresa.telefone': 'Telefone', 'empresa.email': 'E-mail' },
  'Quem assina': { 'usuario.nome': 'Nome', 'usuario.cpf': 'CPF', 'usuario.cargo': 'Cargo' },
  Data: { 'data.hoje': 'Hoje', 'data.extenso': 'Hoje por extenso' },
};
function valores(caso, contato) {
  const p = contato || S.um('contatos', caso?.clienteId) || {}, k = caso || {}, m = cfg().empresa, u = cfg().usuarios.find(x => x.id === euId()) || {};
  const rua = [p.endereco, p.numero && 'nº ' + p.numero, p.complemento, p.bairro, [p.cidade, p.uf].filter(Boolean).join('/'), p.cep && 'CEP ' + p.cep].filter(Boolean).join(', ');
  return {
    'cliente.nome': p.nome, 'cliente.cpf': cpfFmt(p.cpf), 'cliente.rg': p.rg, 'cliente.nascimento': br(p.nascimento), 'cliente.nascimento_extenso': extenso(p.nascimento), 'cliente.nacionalidade': p.nacionalidade, 'cliente.estado_civil': p.estadoCivil, 'cliente.profissao': p.profissao, 'cliente.mae': p.mae, 'cliente.nit': p.nit, 'cliente.endereco': rua, 'cliente.cidade': p.cidade, 'cliente.uf': p.uf, 'cliente.telefone': p.telefone, 'cliente.email': p.email, 'cliente.representante': p.repNome, 'cliente.representante_cpf': cpfFmt(p.repCpf),
    'caso.servico': caso ? servico(k.servico) : '', 'caso.protocolo': k.protocolo, 'caso.nb': k.nb, 'caso.der': br(k.der), 'caso.honorarios': k.honorarios ? reais(k.honorarios) : '', 'caso.forma_pagamento': k.forma, 'caso.responsavel': k.responsavel ? usuario(k.responsavel) : '',
    ...Object.fromEntries(Object.entries(m).map(([a, b]) => ['empresa.' + a, b])), 'usuario.nome': u.nome, 'usuario.cpf': cpfFmt(u.cpf), 'usuario.cargo': u.cargo, 'data.hoje': br(hoje()), 'data.extenso': extenso(hoje()),
  };
}
const rotulo = k => { for (const [g, o] of Object.entries(CAMPOS)) if (o[k]) return `${o[k]} (${g.toLowerCase()})`; return k; };
function preencher(html, v) {
  const faltam = new Set();
  const saida = limpar(html).replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => { k = k.toLowerCase(); if (v[k]) return esc(v[k]); faltam.add(k); return `<mark>________</mark>`; });
  return { html: saida, faltam: [...faltam] };
}
// Todo HTML de modelo passa por aqui antes de ir para a tela.
function limpar(html) {
  if (!window.DOMPurify) { const d = new DOMParser().parseFromString(html || '', 'text/html'); return `<p>${esc(d.body.textContent)}</p>`; }
  return DOMPurify.sanitize(html || '', { ALLOWED_TAGS: ['p', 'div', 'br', 'b', 'strong', 'i', 'em', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'mark', 'span'], ALLOWED_ATTR: ['align'] });
}
const scripts = {};
const carregar = src => scripts[src] ||= new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => { delete scripts[src]; no(new Error('Não foi possível carregar um componente.')); }; document.head.append(el); });
async function lerModelo(arq) {
  if (/\.docx$/i.test(arq.name)) { await carregar('vendor/mammoth.min.js'); return limpar((await mammoth.convertToHtml({ arrayBuffer: await arq.arrayBuffer() })).value); }
  if (/\.(txt|md)$/i.test(arq.name)) return (await arq.text()).split(/\r?\n/).map(l => `<p>${esc(l) || '<br>'}</p>`).join('');
  if (/\.html?$/i.test(arq.name)) return limpar(await arq.text());
  throw new Error('Use um arquivo .docx ou .txt. Arquivos .doc antigos: abra no Word e salve como .docx.');
}
async function paraDocx(html) {
  await carregar('vendor/jszip.min.js');
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const raiz = new DOMParser().parseFromString(limpar(html), 'text/html').body, bloco = /^(P|DIV|H[123]|LI|UL|OL|TABLE)$/, saida = [];
  const trecho = (n, f) => {
    if (n.nodeType === 3) { const s = n.textContent.replace(/\s+/g, ' '); return s ? `<w:r><w:rPr>${f.b ? '<w:b/>' : ''}${f.i ? '<w:i/>' : ''}${f.t ? `<w:sz w:val="${f.t}"/>` : ''}${f.u ? '<w:u w:val="single"/>' : ''}</w:rPr><w:t xml:space="preserve">${x(s)}</w:t></w:r>` : ''; }
    if (n.nodeType !== 1) return ''; if (n.tagName === 'BR') return '<w:r><w:br/></w:r>';
    const g = { ...f }; if (/^(B|STRONG|TH)$/.test(n.tagName)) g.b = 1; if (/^(I|EM)$/.test(n.tagName)) g.i = 1; if (n.tagName === 'U') g.u = 1;
    return [...n.childNodes].map(k => trecho(k, g)).join('');
  };
  const par = (dentro, al, marca) => `<w:p><w:pPr><w:spacing w:after="140" w:line="320" w:lineRule="auto"/>${marca ? '<w:ind w:left="500" w:hanging="300"/>' : ''}${al ? `<w:jc w:val="${{ center: 'center', right: 'right', justify: 'both' }[al] || 'left'}"/>` : ''}</w:pPr>${marca ? `<w:r><w:t xml:space="preserve">${marca} </w:t></w:r>` : ''}${dentro}</w:p>`;
  const andarNo = (n, dest, al0 = '', marca = '') => {
    let solto = ''; const fecha = () => { if (solto) { dest.push(par(solto, al0, marca)); marca = ''; solto = ''; } };
    for (const k of n.childNodes) {
      if (k.nodeType !== 1 || !bloco.test(k.tagName)) { if (k.nodeType === 1 && k.querySelector('p,div,table,ul,ol')) { fecha(); andarNo(k, dest, al0); } else solto += trecho(k, {}); if (!solto.replace(/<[^>]+>/g, '').trim() && !solto.includes('<w:br')) solto = ''; continue; }
      fecha(); const al = (k.getAttribute('align') || al0).toLowerCase(), T = k.tagName;
      if (T === 'TABLE') {
        const ls = [...k.querySelectorAll('tr')], nc = Math.max(1, ...ls.map(r => r.children.length)), w = Math.floor(9000 / nc);
        dest.push(`<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="888888"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(nc)}</w:tblGrid>${ls.map(r => `<w:tr>${Array.from({ length: nc }, (_, i) => { const c = []; if (r.children[i]) andarNo(r.children[i], c); return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${c.join('') || '<w:p/>'}</w:tc>`; }).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`);
      } else if (T === 'UL' || T === 'OL') [...k.children].forEach((li, i) => andarNo(li, dest, al, T === 'OL' ? `${i + 1}.` : '•'));
      else if (k.querySelector('p,div,table,ul,ol,h1,h2,h3')) andarNo(k, dest, al);
      else { const h = /^H/.test(T) ? { b: 1, t: { H1: 32, H2: 28, H3: 25 }[T] } : {}; dest.push(par([...k.childNodes].map(c => trecho(c, h)).join(''), al, marca)); marca = ''; }
    }
    fecha();
  };
  andarNo(raiz, saida);
  const z = new JSZip(), R = 'http://schemas.openxmlformats.org', cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  z.file('[Content_Types].xml', `${cab}<Types xmlns="${R}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
  z.file('_rels/.rels', `${cab}<Relationships xmlns="${R}/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  z.file('word/_rels/document.xml.rels', `${cab}<Relationships xmlns="${R}/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file('word/styles.xml', `${cab}<w:styles xmlns:w="${R}/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`);
  z.file('word/document.xml', `${cab}<w:document xmlns:w="${R}/wordprocessingml/2006/main"><w:body>${saida.join('') || '<w:p/>'}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
async function baixar(filename, data) {
  if (S.modo === 'nuvem') {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (!dl) throw new Error('Baixar arquivos não está disponível nesta visualização.');
    try { await dl.save({ filename, data }); return true; } catch (er) { if (er?.code === 'declined') return false; throw new Error('Não foi possível baixar o arquivo. Tente abrir a página no navegador do computador.'); }
  }
  const a = document.createElement('a'), u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); return true;
}
// Aspas em tudo; apóstrofo na frente de =+-@ evita fórmula maliciosa ao abrir no Excel.
const csv = (cab, ls) => '\ufeff' + [cab, ...ls].map(l => l.map(v => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s) && !/^-?[\d.,]+$/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
