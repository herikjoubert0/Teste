# Estudo 3: uso real do sistema

Usei o sistema no navegador (Chromium), em 1360x850 e em 390x844 com toque. Só está aqui o que aconteceu de fato no teste. As linhas citadas são de `gestor-beneficios/` (a v2 começou como cópia).

**Como contei:** cada clique, toque ou campo tocado vale 1. Lista de escolher vale 2 (abrir e escolher). Digitar não conta. O número foi o mesmo no computador e no celular; o que muda é quanto se rola.

## Resumo

O sistema tem boa base: não vaza para o lado, aguenta 300 contatos e calcula os prazos. Três coisas atrapalham de verdade:

1. **Mistura e perda de dados.** Documentos de um cliente entram no caso de outro, e o caminho mais natural do primeiro atendimento joga fora o benefício e as respostas.
2. **A busca só entende o texto exato.** Quem dita "recibo de terra." recebe zero resultado. Quem escreve "maria santos" não acha "Maria Aparecida dos Santos".
3. **No celular, o importante fica embaixo.** O prazo fatal aparece só depois de rolar e o formulário completo tem 39 telas de altura.

## 1. Tarefas e toques

| Tarefa | Hoje | Meta | O que pesa |
| --- | ---: | ---: | --- |
| a) Grávida MEI: marcar, salvar cliente, 3 documentos, abrir caso e ver os documentos | 14 | 10 | Sai de "Quem se encaixa", salva e depois procura o benefício de novo |
| b) "Recibo de terra", 5 documentos, abrir caso para cliente já cadastrado | 13 | 10 | O bloco abre vazio e é preciso apagar a busca |
| c) Formulário individual (ex.: aposentadoria rural da família, 17 perguntas) | 1 por pergunta, 2 nas listas | igual, com avanço sozinho | 6,1 telas no celular |
| c) Formulário completo, 156 perguntas (144 aparecem no começo) | até 176 | menos de 60 no caso comum | 39 telas no celular, 32 no computador; a primeira pergunta está em y=2231 |
| d) Protocolo (com a busca do cliente) | 5 | 4 | |
| d) Exigência aberta | 5 | 3 | Sempre abre em "Protocolo feito" |
| d) Exigência cumprida | 4 | 2 | Mesmo motivo |
| d) Perícia com data, hora e local | 7 | 5 | Mesmo motivo |
| d) Concessão com NB e renda | 6 | 4 | Mesmo motivo |
| d) Honorário em 6 parcelas, a primeira já paga | 7 | 5 | Forma e número de parcelas |
| d) Quitar 5 parcelas | 5 | 5 | Uma por mês: está certo |
| e) Achar cliente e abrir o caso | 2 | 2 | Bom |
| e) Saber o que fazer hoje | 0 no computador; 1 a 2 rolagens no celular | 0 | Prazo fatal em 4 dias aparece em y=1149, numa tela de 844 |
| f) Teclado: do menu até o primeiro botão da tela | 17 Tabs | 1 ou 2 | O foco se perde a cada tela |

## 2. DEFEITOS

Gravidade: **alta** = perde ou troca dado, ou impede a tarefa. **Média** = confunde ou faz repetir. **Baixa** = acabamento.

### D1. Documentos e respostas de um cliente passam para outro (alta)
- **Acontece:** marquei 3 documentos no bloco Salário-maternidade: MEI e abri o caso da Pessoa A. Depois abri um caso do mesmo pedido para a Pessoa B, pela tela Casos: ele nasceu com os mesmos 3 documentos marcados como recebidos. As respostas também ficam: ao abrir um bloco rural depois de atender a grávida MEI, a barra disse "Não preenche requisito".
- **Onde:** `V.sim` é guardado por benefício, sem cliente, e nunca é limpo: `js/beneficios.js:9` e `:76`, usado em `js/formularios.js:48` e `:51`. Respostas: `V.pR` em `js/beneficios.js:45`, `:60` e `:63`.
- **Reproduzir:** Blocos, MEI, marcar 3, Abrir caso, escolher A, Salvar. Casos, Novo caso, B, mesmo pedido, Salvar, aba Documentos.

### D2. O primeiro atendimento perde o benefício e as respostas (alta)
- **Acontece:** sem cliente cadastrado, marquei "Está grávida" e "É MEI", abri o benefício e toquei em Abrir caso. O sistema mandou cadastrar o cliente. Depois do cadastro, o campo Pedido ao INSS voltou vazio e o cliente ficou sem as respostas. Com outros clientes já cadastrados não há botão para cadastrar um novo ali, e as respostas também não são gravadas no cliente escolhido.
- **Onde:** `js/beneficios.js:113`, `js/formularios.js:37` e `:30`, `js/app.js:103` (`troca-contato` não leva nada adiante).

### D3. Bloco achado pela busca abre vazio (alta)
- **Acontece:** "recibo de terra" acha 27 blocos. Os 27 abrem com "Nenhum documento com esse nome aqui". O texto real é "Recibo de compra da terra". Também abrem vazios 32 de 58 em "certidão de casamento" e 9 de 19 em "laudo médico".
- **Onde:** a lista compara palavra por palavra (`js/beneficios.js:41`); dentro do bloco compara a frase inteira (`js/beneficios.js:54`). A frase é levada por `js/beneficios.js:107`.

### D4. A busca falha com ponto, plural e nome incompleto (alta para quem dita)
- **Acontece nos Blocos:** zero resultado para "recibo de terra." (com ponto), "Recibo de terra?", "recibos de terra", "quero recibo de terra", "recibo da roça", "loas", "encostado" e "licença maternidade".
- **Acontece nos clientes:** "maria santos", "santos maria" e "maria." não acham "Maria Aparecida dos Santos", nem na busca do topo nem em Contatos.
- **Onde:** `js/beneficios.js:40-41`, `js/app.js:149-150`, `js/telas.js:58` e `:69`.

### D5. O primeiro toque depois de digitar um número não vale (alta)
- **Acontece:** em "Quem se encaixa", digitei a idade 28 e toquei em "Mulher". Ficou só a idade; foi preciso tocar de novo. Aconteceu com mouse e com toque simulado. A pessoa acha que respondeu.
- **Onde:** sair do campo dispara `js/beneficios.js:120`, que redesenha a tela inteira (`js/app.js:18`) e apaga o botão durante o toque.

### D6. Recarregar, limpar ou trocar de cliente apaga as respostas sem aviso (alta)
- **Acontece:** as respostas somem ao recarregar. "Limpar" apaga tudo sem Desfazer. Escolher um cliente depois de responder troca tudo pelas respostas dele, sem aviso. Um cadastro digitado pela metade também some ao recarregar.
- **Onde:** `V.pR` só existe na memória (`js/beneficios.js:9`, `:110`, `:122`); rascunho de ficha em `js/app.js:46`.

### D7. O filtro "Pedido" da tela Casos não acha os casos do repertório (média)
- **Acontece:** com dois casos de Salário-maternidade: MEI, filtrar por "Salário-maternidade" mostrou "Nenhum caso encontrado".
- **Onde:** o filtro lista só `cfg().servicos` (`js/telas.js:63`), mas o caso guarda `rep:...` (`js/telas.js:58`).

### D8. Movimentação errada não tem Desfazer, e apagar o andamento não volta atrás (média)
- **Acontece:** registrei "Pedido indeferido" por engano. Só apareceu "Salvo.". Apaguei o andamento, mas o caso continuou em "Preparando recurso", com resultado "Indeferido" e com a tarefa de recurso aberta.
- **Onde:** `js/formularios.js:84-95` e `js/app.js:112`.

### D9. Tarefas velhas ficam abertas depois da concessão (média)
- **Acontece:** depois de "Benefício concedido", continuaram abertas "Perícia ou avaliação social" e "Consultar andamento no Meu INSS". Elas poluem o painel.
- **Onde:** só a exigência cumprida fecha tarefa: `js/formularios.js:93`.

### D10. Trocar "O que aconteceu" apaga o protocolo digitado (média)
- **Acontece:** digitei 999 no protocolo, mudei o tipo para Em análise e voltei. O 999 sumiu e voltou o número antigo.
- **Onde:** `js/app.js:63` só preserva caso, data e detalhes.

### D11. Data digitada no filtro de Relatórios é interrompida (média)
- **Acontece:** digitando pelo teclado 15/01/2026 no campo "De" (navegador em inglês, mês primeiro), só o mês entrou: ficou 01/01/2026 e o foco se perdeu antes do dia.
- **Onde:** `js/app.js:138` redesenha a cada mudança parcial; `js/telas.js:139`.

### D12. Quem usa teclado ou leitor de tela perde o lugar (média; alta para quem depende disso)
- **Acontece:** o foco vai para o começo da página ao trocar de menu, trocar de aba, responder com botão, marcar característica e concluir tarefa. O leitor recomeça do zero. O título da aba do navegador é sempre "Gestor de Benefícios". No celular, o link do logotipo não tem nome.
- **Onde:** `js/app.js:16-19` só devolve o foco a quem tem `id`; `js/app.js:34` e `:155`; `css/app.css:73` esconde o texto do logotipo com `display:none`.

### D13. Número sem limite e vírgula perigosa (média)
- **Acontece:** a idade aceita -5 e 400. A ajuda manda escrever "59,5", mas num navegador em inglês isso virou **595**. No navegador em português ficou certo (59,5). O cadastro aceitou nascimento em 2190.
- **Onde:** `js/beneficios.js:19` (`type="number"`) e `:120`; `js/formularios.js:24-29`.

### D14. Sem resposta do Google Fonts, a tela fica em branco (média)
- **Acontece:** simulando o servidor de fontes sem responder, nada apareceu em 8 segundos. Com internet normal não acontece.
- **Onde:** `css/app.css:1` (`@import`).

### D15. O botão Voltar troca a tela por trás da ficha (média)
- **Acontece:** com um cadastro aberto, Voltar mudou a tela de trás de Casos para Contatos e a ficha continuou na frente.
- **Onde:** `js/app.js:155` e `:46-48`; a ficha não entra no histórico.

### D16. Dois apagamentos seguidos: só o último volta (média)
- **Acontece:** apaguei duas tarefas; Desfazer trouxe só a segunda. Depois de 8 segundos nem ela. Não há lixeira.
- **Onde:** `js/app.js:6-11`.

### D17. Erro sem indicação no campo (média)
- **Acontece:** com CPF inválido a mensagem fica embaixo por 8 segundos, o foco fica em Salvar e o campo não muda. No celular o e-mail inválido fica coberto em parte pelo próprio aviso. Nenhum campo recebe `aria-invalid`.
- **Onde:** `js/app.js:55-58`, `js/formularios.js:25-29`.

### D18. Acabamento (baixa)
- Etiqueta vermelha com contraste 4,46 (o mínimo é 4,5): `css/app.css:5` e `:40`.
- "Ver com dados de exemplo" fica torto porque `.sec` tem dois usos: `css/app.css:62` e `:70`.
- "Faltam 1 obrigatórios": `js/beneficios.js:55`.
- O aviso "Salvo." cobre em parte o botão Registrar movimentação no celular: `css/app.css:61`.
- "Há mudanças não salvas. Feche de novo" só vale por 6 segundos; depois disso é preciso tocar mais duas vezes: `js/app.js:50`.

## 3. MELHORIAS

- **M1. Menu do celular.** São 14 itens numa faixa que rola. Só 4 aparecem inteiros. "Quem se encaixa", o mais usado no atendimento, já fica cortado. Ao abrir Configurações por link, o item ativo fica fora da tela (`js/app.js:2`, `css/app.css:73`).
- **M2. Cabeçalho grande.** Menu, busca e aviso amarelo ocupam 181 dos 844 pontos e nunca saem. Com o celular deitado sobram 230.
- **M3. Painel.** Os contadores (atrasadas, em exigência, parados) parecem botões, mas não levam a lugar nenhum (`js/telas.js:6` e `:38`).
- **M4. A barra some.** Marcando os obrigatórios, a barra sai da tela (430 pontos acima no celular). A pessoa não vê o número subir (`js/beneficios.js:55`).
- **M5. Documentos repetidos no caso.** A aba mostra a lista por nível e, embaixo, a mesma lista de novo: 21 caixas para 12 documentos (`js/formularios.js:68`).
- **M6. Lista com 79 linhas em Pedido ao INSS e 301 em Cliente**, sem pesquisa (`js/formularios.js:40`).
- **M7. Movimentação sempre começa em "Protocolo feito"**, mesmo com o pedido já protocolado (`js/formularios.js:77`).
- **M8. Características no celular** ficam numa caixa de 260 pontos com 1.416 de conteúdo: rolagem dentro de rolagem (`css/app.css:73`).
- **M9. A busca do topo** não procura benefício nem documento. Com 75 Marias, mostra uma parte sem dizer que há mais. A seta para baixo não entra nos resultados (`js/app.js:148-154`).
- **M10. Telefone é texto parado** no caso e no painel: não liga nem abre conversa.
- **M11. Nome igual** é cadastrado de novo sem aviso (`js/formularios.js:29` só confere CPF).
- **M12. Alvos pequenos.** Nomes de cliente e de tarefa têm 22 a 23 pontos de altura. A WCAG pede 24, com exceção se houver espaço em volta; para o dedo, 44 é melhor (`css/app.css:32`).

## 4. O que dizem as referências

- **Uma pergunta por vez**, com volta que preserva o que foi respondido: [GOV.UK, Question pages](https://design-system.service.gov.uk/patterns/question-pages/). A mesma página pede não quebrar o Voltar do navegador e só mostrar o total de perguntas quando ele for confiável. Aqui o total muda com as respostas, então é melhor mostrar a **seção** e quantas faltam nela.
- **Conferir antes de terminar**: [GOV.UK, Check answers](https://design-system.service.gov.uk/patterns/check-answers).
- **Erro ao lado do campo e num resumo, com o foco levado até ele**, só depois que a pessoa tenta avançar: [GOV.UK, Validation](https://design-system.service.gov.uk/patterns/validation/).
- **Número em campo de texto com teclado numérico**: os exemplos de [GOV.UK, Date input](https://design-system.service.gov.uk/components/date-input/) usam `type="text"` com `inputmode="numeric"`.
- **Menu escondido é menos achado que o visível, e a barra comporta até uns 5 itens**: [NN/g, Hamburger menus](https://www.nngroup.com/articles/hamburger-menus/) e [NN/g, Mobile navigation patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/).
- **Busca deve tratar erro de escrita**: [Baymard](https://baymard.com/blog/offer-autocomplete-suggestions-for-misspellings).
- **WCAG 2.2**: foco não escondido (2.4.11), alternativa a arrastar (2.5.7), alvo de 24 (2.5.8), não pedir de novo o que já foi dado (3.3.7): [W3C](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/). D2 fere a ideia da 3.3.7.

As páginas da NN/g e da Baymard foram consultadas pelo resumo da pesquisa; as do GOV.UK e da W3C (menos Check answers), pela própria página.

## 5. Lista final, por prioridade

Todas cabem em JS puro, sem build e sem alert/confirm.

| # | Fazer | Comportamento exato | Pronto quando |
| ---: | --- | --- | --- |
| 1 | Atendimento preso ao cliente (D1) | Respostas e documentos marcados pertencem a um atendimento, com nome à vista no topo do bloco. Ao salvar o caso, as marcas saem do rascunho. "Novo atendimento" começa vazio | O teste A e B dá 3 documentos em A e 0 em B |
| 2 | Caminho do atendimento sem perda (D2) | "Abrir caso" mostra Cliente (com "Cadastrar novo" ali mesmo: nome e telefone) e o Pedido já escolhido. Um Salvar grava cliente, respostas e caso | Sem clientes: caso criado com o pedido certo, `perfil` gravado e documentos marcados, em até 10 toques |
| 3 | Uma só regra de busca (D3, D4) | Função única para topo, Contatos, Casos, Blocos e dentro do bloco: tira acento e pontuação, ignora "quero", "de", "da", aceita qualquer ordem, plural simples e uma lista de sinônimos (roça=rural, encostado=incapacidade, loas=BPC, licença=salário). Sem resultado com todas as palavras, mostra os parecidos e avisa | As 8 frases de D4 trazem resultado; "maria santos" acha a cliente; nenhum bloco achado por documento abre vazio |
| 4 | Não perder toque (D5) | Ao responder, atualizar só o resultado e as perguntas que mudam. O botão tocado continua existindo | Digitar 28 e tocar "Mulher" uma vez grava os dois, com mouse e com toque |
| 5 | Rascunho automático (D6) | Respostas e ficha aberta gravadas neste aparelho a cada mudança. Ao voltar: "Continuar o atendimento de hoje?" com Continuar e Descartar. Limpar e trocar cliente têm Desfazer | Recarregar no meio devolve tudo; Limpar + Desfazer devolve tudo. Guardar o mínimo e apagar ao salvar, pois há dado de saúde |
| 6 | Hoje primeiro (D9, M3) | Painel abre com "Faça agora": até 5 itens, na ordem prazo fatal em até 5 dias, atrasadas, hoje. Cada um com cliente, prazo e um botão. Contadores viram atalhos com filtro | Em 390x844, o prazo fatal dos exemplos aparece sem rolar |
| 7 | Barra de baixo no celular (M1, M2) | 5 itens: Hoje, Atender, Casos, Documentos, Mais. O aviso de backup vira uma linha que pode ser fechada e volta em 7 dias sem backup | Os 5 aparecem inteiros em 320 pontos; todas as 14 telas abrem em até 2 toques; topo com no máximo 110 |
| 8 | Formulário por seções (M8) | No celular, uma pergunta por vez; no computador, uma seção por vez. Sim, Não e Não sei; avança sozinho no botão, com Voltar. Mostra "Seção 3 de 14". Pode parar e ver o resultado a qualquer hora. Perguntas que não mudam o resultado ficam em "Completar depois". No fim, tela para conferir | A primeira pergunta aparece sem rolar; Voltar conserva a resposta; a grávida MEI chega ao benefício em até 8 perguntas |
| 9 | Próximo passo sugerido (M7) | Movimentação mostra botões, não lista. O provável vem primeiro: protocolado sugere Exigência, Perícia, Concedido, Indeferido; em exigência sugere Exigência cumprida | Exigência cumprida em 2 toques a partir do caso |
| 10 | Desfazer completo (D8, D16) | Movimentação salva mostra "Exigência registrada. Desfazer", que devolve etapa, resultado, protocolo e tarefa juntos. Últimas 20 ações em "Desfazer ações recentes" | Indeferido + Desfazer deixa o caso igual ao de antes; dois apagados voltam |
| 11 | Fechar tarefas vencidas pelo andamento (D9) | Ao registrar decisão, perguntar no formulário, já marcado: "Encerrar 2 tarefas que perderam o sentido", com os nomes | Depois da concessão sobra só "Avisar o cliente" |
| 12 | Barra sempre à vista (M4) | Faixa fina presa no topo do bloco e da aba Documentos: porcentagem, barra e "faltam 2" | Com qualquer documento marcado, a faixa está dentro da tela |
| 13 | Uma lista só de documentos (M5) | Cada documento aparece uma vez, com marcação e link na mesma linha. Embaixo, só os que a pessoa acrescentou | 12 documentos mostram 12 caixas |
| 14 | Erro no campo (D13, D17) | Contorno, texto embaixo do campo, `aria-invalid`, `aria-describedby` e foco no primeiro erro. Idade de 0 a 120; nascimento não futuro. Número em texto com `inputmode="decimal"` lido por `numero()` | CPF errado leva o foco ao CPF; "59,5" vira 59,5 em qualquer idioma; 400 é recusado |
| 15 | Foco e nomes (D12) | Botões redesenhados recuperam o foco. Trocar de tela leva o foco ao título e muda o nome da aba. Link "Pular para o conteúdo". Logotipo com nome | Nenhuma das 5 ações de D12 deixa o foco no começo; o conteúdo fica a até 2 Tabs |
| 16 | Escolha com pesquisa (M6, M11) | Cliente e Pedido viram campo com sugestões, com setas e Enter. Nome igual mostra "Já existe" com link para abrir | Achar um pedido entre 79 com 4 letras e 1 toque |
| 17 | Consertos rápidos (D7, D10, D11) | Filtro Pedido lista os pedidos que existem nos casos; trocar o tipo guarda todos os campos; filtro de data só aplica com a data completa | Os três testes de reprodução passam |
| 18 | Fonte sem travar (D14) | Tirar o `@import`; usar fonte do aparelho ou arquivo local | Com o servidor de fontes mudo, a tela aparece em até 1 segundo |
| 19 | Voltar fecha a ficha (D15) | Abrir ficha entra no histórico. Voltar fecha a de cima; com texto não salvo, guarda o rascunho e oferece Reabrir | Voltar com cadastro aberto fecha a ficha e não muda a tela |
| 20 | Busca geral, contato e acabamento (M9, M10, M12, D18) | Busca com grupos Clientes, Casos, Benefícios e Documentos e "Ver todos (75)"; botões Ligar e WhatsApp; vermelho mais escuro; alvos de 44 nas listas; aviso acima dos botões | "Recibo de terra" no topo abre Documentos já filtrado; contraste de pelo menos 4,5 |

**Ordem de entrega:** 1 a 5 primeiro (dado certo), 6 a 9 depois (prático no celular), 10 a 20 em seguida. O item 17 e o 18 são pequenos e podem entrar já.

## 6. O que está bom e não deve mudar

- Nada rola para o lado, nem em 320 pontos, nem com nome de 98 caracteres ou palavra sem espaço.
- Rápido com 300 contatos, 100 casos e 100 tarefas: de 20 a 108 ms por tela com o processador 4 vezes mais lento. No formulário completo, 145 ms por resposta.
- "Pergunta que mais ajuda agora": é a melhor ideia da tela e serve de motor para o item 8.
- Grávida + MEI põe o benefício certo em primeiro com 2 toques.
- Marcação, porcentagem e variações de cada documento, com força da prova.
- Protocolo já cria a tarefa de acompanhar. Exigência calcula prazo fatal e reserva 5 dias. Cumprir fecha a tarefa.
- Busca por CPF e telefone, com ou sem pontuação.
- Parcelas somam o total e "Recebi" resolve com 1 toque e Desfazer.
- O CRM tem o botão Mover, sem depender de arrastar (WCAG 2.5.7).
- Campos com rótulo visível; Enter salva; Esc avisa antes de descartar; tema escuro sem erro de contraste no que o verificador conseguiu medir em 4 telas.
- Tabelas viram fichas no celular. Vermelho para obrigatório, amarelo para recomendado.
- Linguagem simples e avisos honestos ("quem decide é o INSS", "estimativa, não estatística").

## 7. O que não consegui testar

- Celular de verdade, ditado por voz real e teclado do iPhone. Simulei o ditado com frases com ponto, plural e palavras a mais.
- TalkBack, VoiceOver e NVDA. Vi nomes, ordem e foco pelo navegador e pelo verificador axe-core.
- Versão publicada no Claude com banco na nuvem, sincronização entre aparelhos e Especialistas.
- Tempo de pessoas reais. As metas de toque são minhas e devem ser conferidas com o usuário.
