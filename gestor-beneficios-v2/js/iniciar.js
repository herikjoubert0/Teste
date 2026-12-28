// O que foi digitado sobrevive quando a página recebe uma versão nova.
const quente = window.claude?.hot;
quente?.snapshot?.(() => ({ V, pilha: pilha.map((p, i) => i === pilha.length - 1 && sujo ? { ...p, v: estado() } : p) }));
let voltar = null, voltou = false;
function comecar(d) { if (d?.V) Object.assign(V, d.V); if (d?.pilha?.length) voltar = d.pilha; S.iniciar(() => { desenhar(); if (voltar && S.prontos && !voltou) { voltou = true; pilha = voltar.filter(p => D[p.n]); const t = pilha.at(-1), v = t?.v; if (t) { delete t.v; reabrir(v); } } }, avisar).catch(falha); }
// A letra chega depois da tela: sem internet, fica a do aparelho.
const letra = document.createElement('link'); letra.rel = 'stylesheet'; letra.href = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@80..100,500..750&family=Figtree:wght@400..700&display=swap'; document.head.append(letra);
lerRascunho();
quente?.ready ? quente.ready(comecar) : comecar(quente?.data);
