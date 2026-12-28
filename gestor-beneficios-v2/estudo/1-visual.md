# Estudo 1: visual

Como deixar o Gestor de Benefícios mais bonito e mais rápido de ler, sem trocar a base técnica. Nada do sistema foi alterado.

**Como foi feito.** Abri as 14 telas em 1360x850 e 390x844, claro e escuro, com os dados de exemplo, e olhei as imagens. Depois montei um protótipo aplicando o CSS deste arquivo por cima do sistema original, fora do repositório, e fotografei de novo. Todo CSS abaixo saiu desse protótipo. O que não foi testado está marcado como **não testado**.

## 1. O que se vê hoje

### Em todas as telas

- O menu tem 14 itens iguais em fila, sem ícone nem grupo. "Prazos do INSS" pesa o mesmo que "Relatórios".
- **O vermelho não quer dizer nada sozinho.** Ele marca atraso, mas também a aba aberta, o dia de hoje na agenda e a contagem "7 obrigatórios". Quem vê vermelho o dia todo para de ver.
- Cada tela gasta altura antes do trabalho: busca (66px), faixa amarela de backup (43px no computador, 62px no celular) e depois título, números e filtros. Em Casos, a primeira linha começa em 429px de 850.
- Há filete preto grosso acima e abaixo dos números e outro na tabela logo depois. São três linhas fortes sem hierarquia entre elas.
- Título, número, etiqueta e botão usam a mesma letra em peso parecido. A tela fica correta, mas sem cara própria.
- Nomes clicáveis têm de 22 a 23px de altura (até 19 numa tela). O mínimo da WCAG 2.2 é 24, com exceção quando há espaço em volta.
- Número branco sobre o laranja no menu: contraste 3,7. O mínimo para esse tamanho é 4,5.

### Por tela

| Tela | O que se vê |
| --- | --- |
| Início vazio | O botão "Ver com dados de exemplo" sai torto: 5px mais baixo que o vizinho e com o texto empurrado para baixo. A classe `.sec` do botão herda a regra `.sec` dos títulos de seção. **É defeito, não gosto.** |
| Meu painel | O prazo fatal fica na coluna da direita, com o mesmo peso de "Aniversários". No celular essa coluna vai para o fim: o prazo só aparece depois de todas as tarefas. |
| CRM | Em 1360px a quarta coluna sai cortada e o "Mover" dela some pela metade. Cada cartão tem duas etiquetas cinza iguais (dias e valor), então nada se destaca. No celular a fase aberta aparece cortada ("No"), a primeira coluna é a vazia e os cartões ficam fora da tela. |
| Casos | Protocolo quebra em duas linhas. O campo de busca corta o próprio texto de ajuda. No celular os filtros ocupam quatro andares e o primeiro caso começa em 848px, ou seja, **fora da tela de 844**. |
| Ficha do caso | A etapa é só uma lista de escolha. Não dá para ver em que ponto do caminho o caso está. Muito espaço vazio e dois botões "Fechar". |
| Contatos | Legível. Os gráficos do fim ficam depois da lista inteira. |
| Quem se encaixa | 33 características em 7 fileiras empurram o resultado para fora da primeira tela. A pessoa marca e não vê o que mudou. A barra repete a nota: 6,5 vira 65% da barra, sem dizer por quê. Um benefício com "0 confirmados" ainda mostra nota 4. |
| Blocos | 77 benefícios abertos de uma vez: 7.346px no computador e 17.798px no celular. Todo cartão tem uma etiqueta vermelha. Também há erro de plural: "1 opcionais". |
| Ficha do bloco | A barra de chance some quando se rola para marcar documentos, justo quando ela muda. Não se sabe o que significa 63% nem o que falta para subir. |
| Prazos do INSS | "Prazo fatal 01/01/2027, 4 dias" é uma etiqueta de 13px. A informação mais importante do sistema é uma das menores. |
| Tarefas | Boa leitura, mas são 84px por tarefa: cabem seis na tela. |
| Agenda | **O prazo fatal aparece em azul claro, igual a qualquer lembrete**, com o texto "Prazo fatal:" como única diferença. No celular o mês pede rolagem para o lado, dentro do quadro. |
| Modelos | Uma frase no alto e o resto em branco. |
| Especialistas | Um parágrafo com seis nomes longos separados por vírgula. |
| Financeiro | Clara. "Recebido" e "saldo" têm o mesmo peso. |
| Relatórios | "50% concedidos" com só 2 decididos parece estatística e não é. |
| Configurações | Nove "Não preenchido" em sequência. |
| Modo escuro | Contraste bom. Mas o item aberto do menu é um retângulo branco puro, o ponto mais claro da tela, e o cartão do kanban é mais escuro que a coluna, então parece furo. |

## 2. Direção: a pasta e o trilho

Quem usa passa o dia juntando peças: requisito, documento, etapa. O visual deve mostrar isso, com duas ideias e só duas:

1. **Aba de pasta.** O item aberto do menu encosta na folha e vira parte dela, como a orelha de uma pasta suspensa. A marca do sistema já é uma pasta.
2. **Trilho.** Uma fileira de peças, uma por requisito, por documento ou por fase. Cheia é confirmada, vazia falta perguntar, listrada precisa conferir, riscada não cumpre. O mesmo desenho vale na nota, na ficha do caso e nos estados vazios. Aprende-se uma vez.

O resto fica quieto. Regras:

- **Vermelho só para prazo e atraso.** Verde-petróleo é ação e item aberto. Âmbar é "atenção". Verde é "pronto".
- Cor nunca sozinha: há sempre palavra, número ou forma junto.
- Folha branca sobre mesa cinza-esverdeada. A borda separa, não a sombra. Sombra só no aviso que flutua e na lista da busca.
- Só vira cartão o que se pega ou se abre: caso no quadro e benefício em Blocos. Tarefa e resultado são linha.
- Dados em primeiro lugar: nome em negrito escuro, detalhe em cinza, ação em petróleo.

## 3. Cores

`light-dark()` já é usado no sistema, então claro e escuro ficam na mesma linha. Os nomes antigos apontam para os novos para a troca poder ser feita aos poucos.

```css
@import url("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@80..100,500..750&family=Atkinson+Hyperlegible+Next:wght@400..700&display=swap");
:root{color-scheme:light dark;
  /* superfícies */
  --mesa:light-dark(#eff4f2,#0f1615); --papel:light-dark(#ffffff,#18211f); --sup2:light-dark(#e1e9e7,#25322f);
  --linha:light-dark(#d3dddb,#2e3c39); --borda:light-dark(#71827f,#758a86);
  /* texto */
  --ink:light-dark(#14211f,#e6eeec); --mudo:light-dark(#4b5d5a,#a5b6b2);
  /* marca e ação */
  --menu:light-dark(#0e3f3d,#0a1c1b); --menu-ink:#d3e4e1; --menu-rot:#8fb3ae;
  --acao:light-dark(#0f5552,#86d3ca); --acao-ink:light-dark(#ffffff,#06201f); --acao-f:light-dark(#d9ebe8,#1b3a37);
  /* estados: texto e fundo */
  --verm:light-dark(#b0301a,#ff9b82); --verm-f:light-dark(#fce7e1,#42211a);
  --amar:light-dark(#744a00,#edc06a); --amar-f:light-dark(#fbeecb,#382c11); --amar-g:light-dark(#b07400,#edc06a);
  --ok:light-dark(#1a673a,#84d6a0); --ok-f:light-dark(#dff1e5,#183520);
  --azul:light-dark(#1f58a6,#9cc3f7); --azul-f:light-dark(#e3edfa,#1b2e48);
  /* letra */
  --texto:"Atkinson Hyperlegible Next",system-ui,"Segoe UI",Roboto,sans-serif;
  --titulo:Archivo,"Arial Narrow",system-ui,sans-serif;
  --t1:28px; --t2:19px; --t3:16px; --t4:15px; --t5:14px; --t6:13px;
  /* espaço, cantos, movimento */
  --e1:4px; --e2:8px; --e3:12px; --e4:16px; --e5:24px; --e6:40px;
  --r1:4px; --r2:8px; --r3:12px; --rapido:140ms cubic-bezier(.2,.7,.3,1);
  /* nomes antigos, para o CSS atual continuar valendo durante a troca */
  --bg:var(--papel); --sup:var(--mesa); --petro:var(--menu); --link:var(--acao); --botao:var(--acao); --botao-ink:var(--acao-ink); --coral:var(--verm); --coral-f:var(--verm-f);
}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
```

Contraste calculado pela fórmula da WCAG. O mínimo é 4,5 para texto e 3 para borda de campo e gráfico.

| Par | Claro | Escuro | Mínimo |
| --- | --- | --- | --- |


O selo do menu é `#4a1206` sobre `#ffb9a6`: 9,2. A barra amarela atual tem 2,0 sobre o fundo dela; a nova tem 3,2. A `--linha` é só decorativa e fica abaixo de 3 de propósito: nunca use para borda de campo, use `--borda`.

## 4. Letras

- **Títulos e números grandes: Archivo a 88% da largura.** Os nomes de benefício são longos ("Salário-maternidade: empregada em que o INSS paga…"), e a letra estreita economiza linha sem diminuir o tamanho.
- **Texto e dados: Atkinson Hyperlegible Next.** Foi desenhada para não confundir letras e números parecidos. Aqui a pessoa confere CPF, NB e protocolo o dia inteiro.
- **Um ponto a decidir:** nessa letra o zero é cortado. Ajuda em protocolo, mas chama atenção em "R$ 1.800,00". Se incomodar, troque só `--texto` por Figtree; o resto do estudo continua valendo.

| Uso | Tamanho | Peso |
| --- | --- | --- |
| Título da tela | 28 | 680 |
| Número da faixa | 26 (20 no celular) | 660 |
| Título de seção | 19 | 660 |
| Texto, nome do cliente | 16 | 400, 650 |
| Tabela, cartão | 15 | 400 |
| Detalhe, rótulo | 14 | 400, 600 |
| Etiqueta, legenda | 13, o mínimo | 600 |

Sem internet, a letra do sistema entra no lugar. Melhor carregar por `<link>` no `index.html` do que por `@import`, que segura o CSS até responder.

```css
body{background:var(--mesa);font:var(--t3)/1.45 var(--texto)}
h1,h2,h3,.nums b,.medidor b,.nota-g b{font-family:var(--titulo);font-stretch:88%;letter-spacing:0}
h1{font-size:var(--t1);font-weight:680}h2{font-size:var(--t2);font-weight:660}h3{font-size:var(--t3);font-weight:640}
.n,.nums b,time{font-variant-numeric:tabular-nums}
#topo{background:var(--papel)}
```

## 5. Espaço

Seis medidas: 4, 8, 12, 16, 24 e 40. Dentro do grupo, 4 a 8. Entre itens, 12 a 16. Entre seções, 24. A 40 só separa blocos grandes. Cantos: 4 na etiqueta, 8 no botão e cartão, 12 na folha e na coluna. Linha de tabela com cerca de 42px; no toque, controles com 44px.

## 6. Componentes

### Menu

Quatro grupos: **Hoje** (Meu painel, Agenda, Tarefas, Prazos), **Clientes** (CRM, Casos, Contatos), **Benefícios** (Quem se encaixa, Blocos, Especialistas, Modelos) e **Escritório** (Financeiro, Relatórios, Configurações). As rotas não mudam.

```css
#menu{width:216px;background:var(--menu)}
.marca{font-family:var(--titulo);font-stretch:88%;padding:16px 16px 10px}
#nav{padding:0 0 16px 10px;gap:1px}
#nav .grupo{margin:12px 0 3px 12px;font-size:var(--t6);color:var(--menu-rot)}
#nav a{min-height:36px;gap:10px;padding:0 12px;border-radius:var(--r2) 0 0 var(--r2);color:var(--menu-ink);font-weight:500}
#nav a svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#nav a:hover{background:#ffffff14}
/* a aba aberta encosta na folha, como aba de pasta */
#nav a[aria-current]{background:var(--mesa);color:var(--ink);font-weight:650;box-shadow:inset 3px 0 0 var(--acao)}
#nav b{background:#ffb9a6;color:#4a1206;font-size:var(--t6);min-width:22px;text-align:center;padding:1px 6px;margin-right:2px}
#nav .mais{display:none}
@media(min-width:861px) and (max-height:720px){#nav a{min-height:31px}#nav .grupo{margin-top:7px}.marca{padding-block:10px 4px}}
```

Ícones próprios, de traço, numa grade de 24. Ficam dentro do JS, sem arquivo externo. O nome sempre aparece ao lado; ícone sozinho, só com `aria-label`.

```js
const ICONES = {
  painel:'<path d="M4 5h7v6H4zM13 5h7v14h-7zM4 13h7v6H4z"/>',
  agenda:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  tarefas:'<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6.5h9M11 12.5h9M11 18.5h9"/>',
  prazos:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  crm:'<path d="M4 4h4.5v16H4zM10 4h4.5v10H10zM16 4h4v13h-4z"/>',
  casos:'<path d="M3.5 6.5h6l2 2.5h9v10.5h-17z"/>',
  contatos:'<circle cx="12" cy="8" r="3.700"/><path d="M4.5 20c.8-4 3.700-6 7.5-6s6.700 2 7.5 6"/>',
  perfil:'<circle cx="9" cy="8" r="3.5"/><path d="M3 19c.6-3.5 2.800-5.300 6-5.300M13 16.5l2.5 2.5L21 13"/>',
  blocos:'<path d="M7 3.5h7l4 4V20.5H7zM14 3.5v4h4M10 12h5M10 16h5"/>',
  especialistas:'<path d="M4 5h16v11h-8l-4.5 4v-4H4zM8 9h8M8 12h5"/>',
  modelos:'<path d="M5 3.5h10v13H5zM9 20.5h10v-13M8 8h4M8 11h4"/>',
  financeiro:'<path d="M3.5 7h17v11h-17z"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6.5 10v5M17.5 10v5"/>',
  gestao:'<path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/>',
  config:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
```

```js
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const GRUPOS = [['Hoje', ['painel', 'agenda', 'tarefas', 'prazos']], ['Clientes', ['crm', 'casos', 'contatos']],
  ['Benefícios', ['perfil', 'blocos', 'especialistas', 'modelos']], ['Escritório', ['financeiro', 'gestao', 'config']]];
```

### Botões e campos

Uma ação principal por tela, em petróleo cheio. "Adicionar" no topo já é cheio, então nas telas o cheio fica só onde há um passo óbvio (Salvar, Registrar). "Exportar planilha" e "Limpar" viram `.bt.leve`.

```css
.bt{min-height:40px;padding:0 14px;border-color:var(--borda);background:var(--papel);transition:background var(--rapido),border-color var(--rapido)}
.bt:hover{background:var(--sup2)}
.bt.forte{background:var(--acao);border-color:var(--acao);color:var(--acao-ink)}
.bt.forte:hover{filter:none;background:color-mix(in oklab,var(--acao),var(--ink) 18%)}
.bt.leve{border-color:transparent;background:none;color:var(--acao)}
.bt.leve:hover{background:var(--acao-f)}
.bt.perigo{color:var(--verm);border-color:currentColor}
.bt:disabled{opacity:1;background:var(--sup2);color:var(--mudo);border-color:transparent;cursor:default}
input,select,textarea{border-color:var(--borda);background:var(--papel);min-height:40px}
::placeholder{color:var(--mudo);opacity:1}
:focus-visible{outline:3px solid var(--azul);outline-offset:2px}
.fases button[aria-pressed=true],.abas button[aria-pressed=true]{border-color:var(--acao)}
@media(pointer:coarse){.bt,input,select,textarea{min-height:44px}}
```

### Faixa de números

Só o número que pede ação ganha fundo. Cada célula deve virar botão que filtra a lista (**não testado**, depende de JS).

```css
/* faixa de números: uma folha só, sem filetes pretos; quem pede ação ganha fundo */
.nums{border:1px solid var(--linha);border-radius:var(--r3);background:var(--papel);overflow:hidden;margin-bottom:var(--e5)}
.nums>*{padding:12px 16px;border-left:1px solid var(--linha);margin-left:-1px}
.nums b{font-size:26px;font-weight:660}.nums span{font-size:var(--t5)}
.nums .alerta{background:var(--verm-f)}.nums .alerta b,.nums .alerta span{color:var(--verm)}
```

### Trilho

```css
/* TRILHO: uma peça por requisito, documento ou fase. Forma muda junto com a cor. */
.trilho{display:flex;gap:3px;height:10px;width:100%}
.trilho i{flex:1;border-radius:2px;border:1.5px solid var(--borda);background:none}
.trilho .ok{background:var(--ok);border-color:var(--ok)}
.trilho .nao{border-color:var(--verm);background:linear-gradient(to top right,transparent 42%,var(--verm) 42% 58%,transparent 58%)}
.trilho .conferir{border-color:var(--amar-g);background:repeating-linear-gradient(135deg,var(--amar-g) 0 2px,transparent 2px 5px)}
.trilho .aqui{background:var(--acao);border-color:var(--acao);flex:2.4}
.trilho .antes{background:color-mix(in oklab,var(--acao),var(--papel) 45%);border-color:transparent}
```

```html
<div class="trilho" role="img" aria-label="3 de 8 confirmados, 5 a perguntar">
  <i class="ok"></i><i class="ok"></i><i class="ok"></i><i></i><i></i><i></i><i></i><i></i>
</div>
```

- Ordem fixa: confirmado, a perguntar, a conferir, não cumpre. A frase com os números vem sempre embaixo.
- No repertório atual o máximo é 12 requisitos por benefício, e cabe. Documentos chegam a 27: aí use a régua, não o trilho.
- **Ficha do caso:** um trilho de cinco peças para as fases (sem Arquivo), com `antes`, `aqui` e vazio, acima da lista de etapas. O texto diz "Fase 3 de 5: No INSS". (Classes prontas, **não testadas** na ficha.)

### Medidor de chance

```css
.medidor{display:grid;gap:6px}
.medidor .linha{gap:8px;margin:0;align-items:baseline}
.medidor b{font-size:20px;font-weight:660}.medidor b.gde{font-size:40px}
.medidor .faixa{font-weight:650}
.medidor.r b,.medidor.r .faixa{color:var(--verm)}.medidor.y b,.medidor.y .faixa{color:var(--amar)}.medidor.g b,.medidor.g .faixa{color:var(--ok)}
.regua{position:relative;height:12px;border-radius:3px;background:var(--sup2);box-shadow:inset 0 0 0 1px var(--borda)}
.regua i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:var(--verm);transition:width .35s cubic-bezier(.2,.7,.3,1)}
.medidor.y .regua i{background:var(--amar-g)}.medidor.g .regua i{background:var(--ok)}
/* marca de 63%: até onde os obrigatórios levam */
.regua::after{content:"";position:absolute;left:63%;top:-4px;bottom:-4px;width:2px;background:var(--ink)}
.regua-leg{position:relative;height:18px;font-size:var(--t6);color:var(--mudo)}
.regua-leg span{position:absolute;left:63%;translate:-50% 0;white-space:nowrap}
.bloco .regua-leg{display:none}
```

```html
<div class="medidor y">
  <div class="linha"><b class="gde">59%</b><span class="faixa">Normal</span></div>
  <div class="regua" role="meter" aria-label="Chance pela documentação"
       aria-valuemin="0" aria-valuemax="100" aria-valuenow="59" aria-valuetext="59%, Normal"><i style="width:59%"></i></div>
  <div class="regua-leg"><span>teto só com obrigatórios</span></div>
</div>
```

- A marca em 63% é real: em `motor.js`, todos os obrigatórios fortes e nenhum recomendado dá 43 + 20. Vale para os 77 benefícios atuais, porque todos têm recomendados. Se um dia houver bloco sem recomendados, esconda a marca. Se o motor mudar, a marca muda junto.
- Ao lado do número, diga o próximo passo: "Falta: CNIS e atestado". O texto já existe; suba-o para junto da barra.
- Mantenha o aviso "É uma estimativa pela documentação, não uma estatística do INSS".

### Nota de encaixe

A caixa colorida sai. Fica o número grande, o trilho e a frase. Assim a nota se explica.

```css
.rank>li{display:grid;grid-template-columns:56px minmax(0,1fr);gap:4px 14px;padding:14px 0}
.nota-g{width:56px;padding:0;background:none;color:var(--ink);text-align:left}
.nota-g b{font-size:30px;font-weight:660}.nota-g span{color:var(--mudo)}
.nota-g.g,.nota-g.y,.nota-g.r{background:none}
.nota-g.g b{color:var(--ok)}.nota-g.y b{color:var(--amar)}.nota-g.r b{color:var(--verm)}
.rank .conta{font-size:var(--t5);color:var(--mudo);margin-top:5px}
.rank .trilho{max-width:420px;margin-top:8px}
```

```html
<li>
  <div class="nota-g y"><b>6,5</b><span>de 10</span></div>
  <div class="txt"><button class="lk">Salário-maternidade: MEI</button>
    <div class="trilho" role="img" aria-label="3 de 8 confirmados, 5 a perguntar">…</div>
    <div class="conta">3 de 8 confirmados · 5 a perguntar</div></div>
</li>
```

Com zero confirmados, troque o número por um traço e escreva "Falta perguntar". Nota 4 sem nenhuma resposta engana. (**Não testado.**)

### Cartão de caso

Quatro linhas: nome, pedido, protocolo e rodapé com tempo e valor. O responsável só aparece quando a equipe tem mais de uma pessoa. "Mover" vira uma seta de 32px com nome para leitor de tela; é a alternativa ao arrasto que a WCAG 2.5.7 pede, então **não pode sair**.

```css
.quadro{gap:10px}
.col{flex:1 0 232px;background:light-dark(#e1e9e7,#0b100f);border-radius:var(--r3);padding:8px;min-height:220px}
.col header{padding:4px 6px 0;margin-bottom:8px}.col header h3{font-size:var(--t4)}
.col.alvo{outline:2px dashed var(--acao);outline-offset:-2px;background:var(--acao-f)}
.cartao{border:1px solid light-dark(transparent,#2e3c39);border-radius:var(--r2);padding:10px 12px;margin-bottom:8px;gap:3px;font-size:var(--t4);transition:border-color var(--rapido)}
.cartao:hover,.cartao:focus-within{border-color:var(--acao)}
.cartao .lk{color:var(--ink);font-size:var(--t3);font-weight:650;min-height:24px}
.cartao .pe{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:var(--t5);color:var(--mudo)}
.cartao .pe .n{margin-left:auto}
.cartao .mover{min-width:32px;min-height:32px;margin:-6px -8px -6px 0;border:0;border-radius:var(--r1);background:none;color:var(--acao);cursor:pointer;display:grid;place-items:center}
.cartao .mover:hover{background:var(--acao-f)}
.cartao .mover svg{width:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cartao.parado .tempo{color:var(--verm);font-weight:650}
.cartao.arrastando{opacity:.4}
```

```html
<article class="cartao parado" draggable="true" data-caso="…">
  <button class="lk" data-a="caso" data-id="…">Jurema Alencar Tobias</button>
  <div>Aposentadoria rural</div><div class="nota">EXEMPLO-1002</div>
  <div class="pe"><span class="tempo">Parado há 71 dias</span><span class="n">R$ 3.000</span>
    <button class="mover" data-a="mover" data-id="…" aria-label="Mover Jurema Alencar Tobias para outra etapa">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg></button></div>
</article>
```

Ao arrastar: o original fica no lugar a 40% (`.arrastando`) e só a coluna que aceita muda de fundo. Ao soltar, o "Desfazer" que já existe confirma.

### Tabela

```css
.rol{background:var(--papel);border:1px solid var(--linha);border-radius:var(--r3)}
table{font-size:var(--t4)}
th{border-bottom:1px solid var(--linha);padding:9px 12px;font-size:var(--t5);font-weight:600}
td{padding:9px 12px;vertical-align:middle}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover{background:color-mix(in oklab,var(--acao-f),transparent 55%)}
td .lk{color:var(--ink);font-weight:650;min-height:24px}td .lk:hover{color:var(--acao)}
td.cod,td[data-l=Protocolo]{white-space:nowrap;font-variant-numeric:tabular-nums}
```

### Painel lateral

A barra de chance fica presa no alto enquanto se marcam documentos. Um só "Fechar", no cabeçalho.

```css
dialog{background:var(--papel);box-shadow:none;border-left:1px solid var(--linha)}
dialog::backdrop{background:light-dark(#0e201e66,#000a)}
.pl-cab{padding:14px 20px;align-items:flex-start}
.pl-corpo{padding:18px 20px}.pl-pe{padding:12px 20px;background:var(--papel)}
.topo-forca{position:sticky;top:-18px;z-index:2;background:var(--mesa);border-radius:0;margin:-18px -20px 16px;padding:14px 20px;border-bottom:1px solid var(--linha)}
.nivel h3,.nivel.obrigatorio h3,.nivel.recomendado h3{background:none;color:var(--ink);padding:0 0 8px;border-radius:0;border-bottom:1px solid var(--borda)}
.nivel li.tem label{color:var(--ink)}
input[type=checkbox]{accent-color:var(--acao)}
@media(prefers-reduced-motion:no-preference){dialog[open]{animation:entra .18s cubic-bezier(.2,.7,.3,1)}@keyframes entra{from{translate:24px 0;opacity:.4}}}
```

### Estados vazios

Três partes: o que é, por que está vazio e o botão que resolve. Vazio bom ("Nada vence nos próximos 10 dias") fica em uma linha, sem botão.

```css
.vazio-b{display:grid;gap:10px;justify-items:start;padding:20px 0;max-width:56ch}
.vazio-b .trilho{width:132px}
.vazio-b h3{font-size:18px}.vazio-b p{color:var(--mudo)}
.inicio{background:var(--papel);color:var(--ink);border:1px solid var(--linha);border-radius:var(--r3)}
.inicio p{color:var(--mudo)}
.inicio .bt{background:var(--acao);color:var(--acao-ink);border-color:var(--acao)}
/* o nome .sec colide com o título de seção; por isso o botão fica torto hoje */
.inicio .bt.sec{margin:0;padding:0 14px;background:none;color:var(--ink);border:1px solid var(--borda)}
```

| Tela | Título | Botões |
| --- | --- | --- |
| Modelos | Traga o primeiro modelo | Importar do Word, Escrever do zero |
| CRM, coluna vazia | Nenhum caso aqui. | nenhum |
| Casos com filtro | Nenhum caso com esses filtros | Limpar filtros |
| Quem se encaixa | Marque o que você já sabe da pessoa | nenhum, as opções estão ao lado |
| Especialistas | Sobre o que é a dúvida? | três perguntas de exemplo |

### Outros ajustes

```css
.chips{gap:6px}.chips button{min-height:36px;padding:0 12px;border-radius:var(--r2);border-color:var(--borda);font-weight:500;font-size:var(--t4)}
.chips button[aria-pressed=true]::before{content:"✓ "}
.prox{background:var(--acao-f);color:var(--ink);border-radius:var(--r3)}.prox .nota{color:var(--mudo)}
.bloco{background:var(--papel);padding:14px;gap:6px}
.bloco p{font-size:var(--t5);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sec{border-top:1px solid var(--linha)}
.dia.hoje .num{background:var(--acao);color:var(--acao-ink)}
.ev{border-radius:var(--r1)}.ev.fatal{background:var(--verm);color:light-dark(#fff,#2a0d06);font-weight:650}
.tag{border-radius:var(--r1)}.lista .lk{min-height:24px;color:var(--ink)}.lista .lk:hover{color:var(--acao)}
```

- **Agenda:** adicione a classe `fatal` ao evento de prazo fatal. É a correção de maior efeito por linha escrita.
- **Prazos:** o número de dias vira o começo da linha, a 26px: "4 dias", com a data embaixo. (**Não testado.**)
- **Relatórios:** com menos de 10 decididos, escreva "1 de 2 concedidos" no lugar de 50%.
- **Blocos:** mostre primeiro as áreas e abra uma por vez, ou lembre a última área usada. Só cortar o resumo em duas linhas já baixou de 7.346 para 4.929px.

## 7. Celular

O menu desce para o rodapé: Meu painel, Agenda, Prazos, Casos e **Mais**, que abre os 14. O kanban empilha as etapas em vez de rolar para o lado, porque ali o arrasto nativo do navegador não é confiável e "Mover" já resolve. A tabela vira ficha com o nome no alto e sem linhas vazias.

```css
@media(max-width:860px){
  #menu{order:2;width:100%;border-top:1px solid var(--linha);background:var(--papel);padding-bottom:env(safe-area-inset-bottom)}
  .marca,#nav .grupo{display:none}
  #nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:4px;overflow:visible;gap:2px}
  #nav a{display:none}
  #nav a[data-fixo],#nav .mais,body.menu-aberto #nav a{display:flex}
  #nav a,#nav .mais{position:relative;flex-direction:column;justify-content:center;gap:2px;min-height:52px;padding:4px 2px;border:0;border-radius:var(--r2);background:none;color:var(--mudo);font:600 13px/1.1 var(--texto);text-align:center;align-items:center}
  #nav .mais svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}
  #nav a[aria-current]{background:var(--acao-f);color:var(--ink);box-shadow:none}
  #nav b{position:absolute;top:2px;left:calc(50% + 6px);margin:0;padding:0 4px;min-width:18px;line-height:18px}
  body.menu-aberto #nav{grid-template-columns:repeat(3,minmax(0,1fr))}
  #topo{padding:8px 16px}#tela{padding:14px 16px 24px}
  .cab{gap:8px;margin-bottom:12px}
  .duas.painel>div:last-child{order:-1}
  .quadro{display:grid;overflow:visible}.col{min-height:0;max-width:none}
  .fases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;border:0}
  .fases button{min-height:44px;padding:4px;font-size:var(--t6);line-height:1.15;border:1px solid var(--linha);border-radius:var(--r2);background:var(--papel)}
  .fases button[aria-pressed=true]{background:var(--acao-f);border-color:var(--acao)}
}
@media(max-width:600px){
  .nums{grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:16px}
  .nums>*{padding:8px 10px;border-top:1px solid var(--linha);margin-top:-1px}.nums b{font-size:20px}.nums span{font-size:var(--t6);line-height:1.2;display:block}
  .filtros:not(:has(h2)){display:grid;grid-template-columns:1fr 1fr;gap:8px}.filtros label:has(input[type=search]){grid-column:1/-1}.filtros select,.filtros input{width:100%}
  /* a linha vira ficha: nome em cima, o resto em duas colunas, sem linha vazia */
  .stack tr{grid-template-columns:1fr 1fr;gap:2px 12px;padding:10px 12px}
  .stack td,.stack td::before{all:unset}
  .stack td{display:block;font-size:var(--t5)}.stack td:first-child{grid-column:1/-1;font-size:var(--t3)}
  .stack td:not(:first-child)::before{content:attr(data-l) " ";color:var(--mudo);font-size:var(--t6);display:block}
  .stack td:empty{display:none}
}
```

O botão Mais precisa de JS: alternar `menu-aberto` no `body`, manter `aria-expanded` certo, fechar ao escolher, ao apertar Esc e ao mudar de tela. Marque os quatro fixos com `data-fixo`. Como o menu está em fluxo, e não flutuando, ele nunca cobre o campo em foco.

Ainda precisa de ajuste na aplicação: em Casos, os filtros devem ir para um `<details>` "Filtrar (2)", com a busca de fora; no painel, só "Prazos fatais" deve subir, porque no protótipo subiu a coluna inteira e empurrou as tarefas; na agenda, abrir em Lista por padrão abaixo de 600px.

### Medido antes e depois, com os dados de exemplo

| Medida | Hoje | Protótipo |
| --- | --- | --- |
| Casos, primeira linha, celular | 848px, fora da tela | 582px |
| CRM, primeiro cartão visível, celular | cortado, fora à direita | 564px, inteiro |
| CRM, rolagem lateral do quadro em 1360px | sim | não |
| Blocos, altura no computador e celular | 7.346 e 17.798px | 4.929 e 12.107px |
| Quem se encaixa, resultado na primeira tela (1360px) | não, só a pergunta cortada | sim, pergunta e 3 benefícios |
| Botões e links com menos de 24px | até 19 numa tela | 0 |
| Página com rolagem lateral em 390px | não | não |

## 8. Lista priorizada

Impacto e esforço: A alto, M médio, B baixo.

| # | Item | Impacto | Esforço | Como conferir |
| --- | --- | --- | --- | --- |
| 1 | Prazo fatal em destaque na Agenda, no painel e em Prazos | A | B | Na agenda, o prazo fatal tem fundo cheio diferente dos outros. Em 390px, "Prazos fatais" vem antes das tarefas |
| 2 | Novas cores, com vermelho só para prazo e atraso | A | B | Nenhuma aba, contagem de documento ou dia de hoje em vermelho. Todos os pares da seção 3 passam |
| 3 | Corrigir o botão torto do início vazio | M | B | Os dois botões têm o mesmo topo e altura |
| 4 | Quem se encaixa em duas colunas: respostas à esquerda, resultado à direita | A | M | Em 1360x850, com duas características marcadas, a pergunta e ao menos 2 benefícios aparecem sem rolar |
| 5 | Trilho na nota de encaixe | A | M | Número de peças igual ao de requisitos. A frase bate com o trilho. Entende-se em preto e branco |
| 6 | Régua de chance presa no painel, com marca de 63% | A | B | Rolando até o último documento, a porcentagem continua visível. `role="meter"` com valor correto |
| 7 | Menu em grupos, com ícones e aba de pasta | A | M | 14 rotas funcionam. Em 1366x650 o menu cabe ou rola sem cortar |
| 8 | Menu no rodapé no celular | A | M | Em 390px, qualquer tela em até 2 toques. "Mais" abre e fecha com teclado |
| 9 | Cartão de caso novo e quatro colunas sem corte | A | M | Em 1360px, a fase No INSS não rola para o lado. "Mover" funciona sem arrastar |
| 10 | Kanban empilhado e fases visíveis no celular | A | B | Em 390px, as 6 fases aparecem inteiras e nada rola para o lado |
| 11 | Tabelas: protocolo em uma linha, nome em destaque, ficha no celular | M | B | Nenhum protocolo quebrado em 1360px. Nenhum campo vazio na ficha |
| 12 | Letras Archivo e Atkinson | M | B | Sem internet, a tela abre com a letra do sistema e nada quebra |
| 13 | Faixa de números sem filetes e com alerta em fundo | M | B | Só números que pedem ação têm fundo. Zero nunca fica vermelho |
| 14 | Filtros recolhidos no celular | M | M | Em 390px, o primeiro caso começa antes de 480px |
| 15 | Aviso de backup só quando preciso | M | M | A faixa some por 7 dias depois do backup. Um ponto fixo em Configurações diz quando foi o último |
| 16 | Blocos por área e resumo em duas linhas | M | M | Abertura com menos de 2.500px em 1360px. A busca continua varrendo os 77 |
| 17 | Trilho de fases na ficha do caso | M | M | A ficha diz "Fase X de 5" e muda ao trocar a etapa |
| 18 | Estados vazios com botão | M | B | Modelos, Casos com filtro e Especialistas têm uma ação que funciona |
| 19 | "Falta perguntar" no lugar de nota sem confirmação | M | B | Benefício com 0 confirmados não mostra número |
| 20 | Textos: plural de "opcional", "1 de 2" em amostra pequena | B | B | Nenhum "1 opcionais" ou "1 confirmados". Sem porcentagem com menos de 10 decididos |

**Ordem sugerida:** 1, 2, 3, 6, 11, 12 e 13 num passo só, porque são quase só CSS. Depois 4, 5, 9 e 10. Por fim 7, 8 e o resto.

## 9. O que não mudar

- O verde-petróleo, a marca da pasta e o fundo claro. São a identidade; mudam só os tons.
- Painel lateral para fichas, com abas e "Voltar". Manter a lista atrás ajuda.
- "Desfazer" no lugar de pergunta de confirmação.
- O botão Mover, os campos de 44px no toque e o foco azul de 3px.
- A "Pergunta que mais ajuda agora" e a busca única no topo.
- Os avisos honestos: estimativa, confira na carta, quem decide é o INSS.
- As rotas, os `data-a`, `data-id` e as classes que os testes usam: `.inicio`, `.bloco`, `.nivel`, `.rank li`, `.prox`, `.esc`, `.chips`, `.topo-forca b`, `.lk`.
- Nada de gráfico novo, animação de entrada em lista, avatar, ilustração ou biblioteca de ícones.

## 10. Fontes

- WCAG 2.2: [tamanho mínimo de alvo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [o que mudou, com arrasto e foco](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), [contraste de campos e gráficos](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
- [W3C, padrão de medidor](https://www.w3.org/WAI/ARIA/apg/patterns/meter/): faixa e texto do valor.
- [Atlassian, arrastar e soltar](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines): original a 40%, fundo na coluna que aceita. [Acessibilidade](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines/): sempre um botão alternativo (lida só no resumo da busca).
- [HubSpot, redesenho da ficha](https://product.hubspot.com/blog/rethinking-hubspots-record-design-with-usability-in-mind): menos cor para o alerta aparecer, menos espaço vazio e fora com ícone que ninguém reconhece.
- [Linear, redesenho da interface](https://linear.app/now/how-we-redesigned-the-linear-ui): menos ruído no menu e texto neutro mais contrastado.
- [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/): uma pergunta por vez e cuidado com indicador de passos.
- [Nielsen Norman, estados vazios](https://www.nngroup.com/articles/empty-state-interface-design/): dizer a situação, ensinar e dar o caminho.
- [Carbon, tabela](https://carbondesignsystem.com/components/data-table/style) e [Material, navegação inferior](https://m1.material.io/components/bottom-navigation.html): alturas de linha de 24 a 48px e de 3 a 5 destinos (resumo da busca).
- [Aurum, kanban do Astrea](https://www.aurum.com.br/blog/gestao-kanban-astrea/) e [Clio, tarefas](https://www.clio.com/features/task-management/): softwares jurídicos tratam prazo, tarefa e etapa no mesmo quadro. São páginas de venda; não entrei nos sistemas.
- [Braille Institute, Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/): formas distintas e uso livre. [Google Fonts](https://fonts.google.com/) entrega as duas letras (testado).

**Não verificado:** leitor de tela, aparelho real, Safari e Firefox, uso por pessoas, sistema hospedado (inclusive se a hospedagem libera o Google Fonts) e a tela de Especialistas com conversa, que só funciona dentro do Claude.
