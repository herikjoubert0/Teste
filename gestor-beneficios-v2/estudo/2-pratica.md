# Estudo 2: a prática do dia a dia

Feito em 28/12/2026, lendo o código de `gestor-beneficios` e pesquisando como escritórios e softwares previdenciários trabalham.

Como ler as marcas:

- **[F1], [F2]...** veio de fonte, listada no fim.
- **[R]** veio do repertório do próprio sistema (`conhecimento/relatorios/`).
- **[A]** é avaliação minha. Os números marcados assim são ponto de partida e devem ser editáveis.

## Resumo

O sistema já é bom em **saber** (requisitos, documentos, nota) e em **guardar** (casos, prazos, dinheiro). O que falta é **conduzir**: dizer o que fazer agora, com quem, e deixar a mensagem pronta. Hoje a pessoa precisa lembrar de olhar cinco telas (Painel, Prazos, Tarefas, CRM e Financeiro) e escrever cada mensagem do zero.

Três mudanças resolvem a maior parte:

1. Uma tela **Meu dia**, com uma fila única em ordem de urgência.
2. Um botão **WhatsApp** em todo lugar onde há cliente, com texto pronto e registro do envio.
3. **Documentos e exigências com situação de verdade** (pedi, chegou, veio ruim, está certo, não tem), no lugar de uma caixinha marcada.

Antes disso, há quatro defeitos para corrigir (item 1).

---

## 1. O dia típico

| Hora | O que acontece | O que ajuda |
| --- | --- | --- |
| Começo da manhã | Ver o que vence, perícias de hoje e de amanhã | Uma lista só, por urgência |
| Manhã | Ronda no Meu INSS: abrir pedido por pedido, ver se mudou | Protocolo com botão de copiar, fila por data da última conferência, um clique para "nada mudou" |
| Manhã | Tratar o que mudou: exigência, perícia, decisão | Prazo calculado, itens separados, mensagem ao cliente pronta |
| Ao longo do dia | Contatos novos dos anúncios | Cadastro em segundos, roteiro curto, retorno marcado |
| Tarde | Cobrar documentos, conferir os que chegaram | Lista do que falta por cliente, mensagem com poucos itens |
| Tarde | Montar e protocolar | Conferência final antes do envio |
| Fim do dia | Cobrar parcelas, dar notícia a quem está sem retorno | Avisos por data de vencimento e por tempo sem contato |
| Sexta | Olhar números: qual anúncio traz contrato e dinheiro | Funil por campanha |

O que as fontes confirmam:

- Usar **questionário padronizado** no primeiro atendimento. Cada "sim" vira uma investigação e, quando couber, um documento a pedir. Registrar o atendimento no mesmo dia, com próximo passo [F1].
- Separar a carteira em análise, exigência e concluídos; avisar antes do vencimento e quando o pedido fica parado; transformar mudança em tarefa com cliente, protocolo e responsável [F2].
- Ter **rotina fixa e um responsável** pela conferência. "Concluído" no INSS não quer dizer aprovado: é preciso abrir e ver a decisão [F3].
- Muita perda de prazo acontece porque ninguém viu o aviso. Conferir se os anexos entraram antes de enviar [F4].
- Combinar com o cliente de quanto em quanto tempo ele terá notícia. Uma fonte comercial sugere resposta em até 24 horas e atualização quinzenal [F5].
- Responder rápido a quem chega: num estudo com empresas dos Estados Unidos, quem tentou contato em até uma hora qualificou quase sete vezes mais do que quem esperou uma hora a mais [F6]. Não é estudo do nicho previdenciário, mas a direção vale.

---

## 2. O fluxo atual, passo a passo

| Passo | Como é hoje | Cliques, fora digitação | Problema |
| --- | --- | --- | --- |
| **Contato novo** | *Quem se encaixa* › marcar características › Salvar no cliente › Salvar; ou *Novo contato* com mais de 20 campos | 3 mais as respostas | Quem é salvo aqui **não entra no CRM nem gera tarefa**. Se o dono não abrir caso, a pessoa some |
| **Abrir caso** | Clicar no benefício › Abrir caso › Salvar | 3 | Exige escolher o benefício. Quem ainda está em dúvida não cabe no funil |
| **Proposta** | Mudar a etapa | 2 | Avisa que parou em 7 dias, mas sem retorno marcado nem motivo da perda |
| **Procuração** | Editar dados › data › Salvar › mudar etapa | 4 | Registrar a assinatura e mover são dois trabalhos |
| **Documentos** | Marcar a caixa de cada um | 1 por documento | Só existe "tem" ou "não tem". Não se sabe quando foi pedido, nem se veio ilegível. A mensagem de cobrança é escrita à mão |
| **Protocolo** | Registrar movimentação › número › Salvar | 2 | Bom. Mas não confere nada antes e deixa aberta a tarefa "Protocolar" |
| **Acompanhar** | *Prazos* › Consultar agora › Sem novidade | 1 por caso | Boa base. Mostra só 25, fica fora do Painel, não copia o protocolo e só fica vermelho depois de 15 dias |
| **Exigência** | Registrar › escolher tipo › data › Salvar | 3 | Prazo vira tarefa, ótimo. O pedido do INSS é um texto único: não dá para ver qual item falta |
| **Perícia** | Registrar › data, hora e local | 3 | Uma tarefa no dia. Sem aviso ao cliente antes e sem "aconteceu ou faltou" |
| **Decisão** | Registrar concedido ou indeferido | 3 | Cria "Avisar o cliente", sem texto. Não puxa a cobrança |
| **Recurso** | Tarefa com prazo de 30 dias | 3 | Ao registrar "Recurso protocolado", a tarefa com prazo fatal **continua aberta**. Não há registro do resultado do recurso |
| **Cobrança** | Aba Financeiro › Cobrar cliente › valores | 3 | "Forma de pagamento" é texto livre. Nada calcula parcelas ou êxito, nem lembra o cliente |

**O que se repete:** abrir o caso, copiar telefone, ir ao WhatsApp, escrever, voltar e anotar. Isso acontece em toda etapa e hoje não tem nenhum apoio.

**O que já funciona e deve ficar:** a pergunta que mais ajuda agora, as variações de documento, o "Registrar movimentação" que cria prazo, os fluxos por etapa, o "desfazer" e a ausência de senhas.

---

## 3. Melhorias

### Item 1. Corrigir quatro defeitos que enganam

**Problema.** Encontrados na leitura do código:

| Defeito | Onde | Efeito |
| --- | --- | --- |
| Editar um documento do repertório (por exemplo, colar o link) troca o registro inteiro e apaga `rid` e `vi` | `formularios.js`, `D.doc`, `n[i] = v` | O documento desmarca na lista principal, a barra de chance cai e o link não aparece |
| Qualquer andamento conta como conferência no INSS, inclusive "Documento gerado" e anotação | `telas.js`, `T.prazos`, cálculo de `cons` | O pedido parece conferido hoje sem ninguém ter olhado |
| O filtro "Pedido" em Casos só lista os pedidos antigos, sem os do repertório | `telas.js`, `T.casos`, `filtro('cServ')` | Casos criados pelos blocos não podem ser filtrados |
| Só "Exigência cumprida" fecha tarefas | `formularios.js`, `D.mov` | "Protocolar" e "Recurso" seguem abertas, com prazo falso no Painel |

**Regra exata.**

- Documento: `n[i] = { ...n[i], ...v }`. Se `ok` passar a falso, manter `rid` e `vi`.
- Última conferência = maior data entre `consultado` e os andamentos de tipo diferente de `obs` e `msg`. Se não houver, usar a data do protocolo.
- Filtro: listar os pedidos que aparecem nos casos, com nome por `servico()`.
- Ao salvar a movimentação, concluir as tarefas abertas do mesmo caso: `protocolo` fecha `protocolar`; `cumprida` fecha `exigencia`; `recurso` fecha `recurso`. O "Desfazer" reabre.

**Critério.** Editar o link de um documento marcado não muda a porcentagem. Gerar um Word não muda a data de conferência. Depois de "Recurso protocolado", nenhuma tarefa de recurso daquele caso fica aberta.

---

### Item 2. Mensagens prontas de WhatsApp, com registro

**Problema.** Toda etapa termina em uma mensagem, e o sistema não ajuda a escrever nem a lembrar o que foi dito.

**Na tela.**

1. Botão **WhatsApp** na ficha do caso, no contato, em Meu dia e na parcela.
2. Abre o painel com a mensagem sugerida para aquela situação, já preenchida e editável. Um seletor permite trocar.
3. Dois botões: **Abrir no WhatsApp** e **Copiar texto**.
4. Ao voltar, aparece "Você enviou?" com **Enviei** e **Não enviei**. Só "Enviei" registra.
5. Em *Configurações › Mensagens*, o dono muda os textos.

**Dados.** `config.mensagens: [{ id, nome, quando, texto }]`. No caso: `andamentos` com `tipo: 'msg'`, `modelo`, `d`, `txt`. No contato sem caso: `conversas`, com o mesmo formato. Em ambos: `ultimoContato`.

**Regra exata.**

- Link: `https://wa.me/<número>?text=<texto codificado>`. Número internacional, só dígitos [F7]. Usar `encodeURIComponent`.
- Telefone: tirar tudo que não é número e os zeros da frente. Com 10 ou 11 dígitos, colocar `55` na frente. Com 12 ou 13 e começando por `55`, manter. Outro tamanho: desligar o botão e mostrar "Confira o telefone com DDD". Decidir pelo tamanho, porque 55 também é DDD.
- Abrir o link não prova o envio. Por isso a pergunta do passo 4.
- Se o navegador bloquear a janela, "Copiar texto" precisa continuar funcionando. Testar dentro da página publicada.
- Campo vazio não vira espaço em branco: o painel avisa o que falta e o botão espera.
- Nunca colocar CPF, doença, CID ou senha na mensagem [A].

**Textos sugeridos** (originais, para o dono ajustar):

| id | Texto |
| --- | --- |
| `primeiro` | Oi, {nome}! Aqui é {eu}, da {empresa}. Recebi seu contato sobre o INSS. Posso fazer algumas perguntas rápidas para ver o que se aplica ao seu caso? |
| `retorno` | Oi, {nome}! Ficamos de continuar a conversa sobre o seu pedido no INSS. Ainda quer ver isso? Se preferir outro horário, me diga qual. |
| `ultimo` | Oi, {nome}. Não quero incomodar, então esta é minha última mensagem por enquanto. Se quiser retomar, é só responder aqui. |
| `docs` | Oi, {nome}! Para o seu pedido, falta me mandar:{lista}Pode ser foto, com a folha inteira aparecendo e sem reflexo. Se não tiver algum, me avise que vemos outro que sirva. |
| `refazer` | Oi, {nome}! Recebi, obrigado. Só este precisa vir de novo: {documento}. Motivo: {motivo}. |
| `recebi` | Oi, {nome}! Conferi tudo e seus documentos estão completos. O próximo passo é enviar o pedido ao INSS. Aviso quando estiver feito. |
| `protocolo` | Oi, {nome}! Seu pedido foi enviado ao INSS em {data}. Protocolo: {protocolo}. Isso confirma a entrega, ainda não é a resposta. Vou acompanhar e te aviso de qualquer mudança. |
| `semnovidade` | Oi, {nome}! Conferi seu pedido em {data} e ele continua em análise. Não precisa fazer nada agora. |
| `exigencia` | Oi, {nome}! O INSS pediu mais informações para continuar. Preciso de você até {data}:{lista}É importante não passar dessa data. Consegue? |
| `pericia` | Oi, {nome}! Sua {avaliacao} no INSS foi marcada: {data}, às {hora}, em {local}. Leve documento com foto e os originais dos papéis ligados ao pedido. Pode confirmar que vai? |
| `pericia1` | Oi, {nome}! Lembrete: é amanhã, {data}, às {hora}, em {local}. Se acontecer algum problema, me avise antes do horário. |
| `periciadepois` | Oi, {nome}! Como foi hoje no INSS? Conseguiu ser atendido? |
| `concedido` | Oi, {nome}! Boa notícia: o INSS aprovou seu pedido. Vou conferir as datas e o valor e te explico os próximos passos. |
| `negado` | Oi, {nome}. O INSS respondeu e, desta vez, negou o pedido. Vou ler o motivo e te digo quais são os caminhos. Existe prazo, então falamos até {data}. |
| `parcela` | Oi, {nome}! Lembrete: a parcela de {valor} vence em {data}. |
| `atraso` | Oi, {nome}! Não localizei o pagamento de {valor}, que venceu em {data}. Se já pagou, me mande o comprovante, por favor. Se precisar combinar outra data, me avise. |

`{nome}` é só o primeiro nome. `{lista}` sai com um item por linha.

**Critério.** Do caso até o WhatsApp aberto com texto certo: no máximo 2 cliques. Nada é registrado sem "Enviei". Telefone `(55) 99999-0000` gera `5555999990000`.

---

### Item 3. Tela "Meu dia"

**Problema.** O Painel só mostra tarefas criadas. Não mostra pedido sem conferência, documento sem cobrança, cliente sem notícia nem parcela vencendo.

**Na tela.** Vira a tela inicial. No topo, uma frase: "7 coisas hoje, 2 com prazo". Abaixo, blocos nesta ordem, escondendo os vazios:

1. **Não pode passar de hoje:** prazos fatais em até 3 dias, perícias de hoje e amanhã.
2. **Responder:** contatos novos e retornos marcados.
3. **Conferir no Meu INSS:** a ronda (item 7).
4. **Documentos:** cobrar e conferir.
5. **Avisar clientes:** decisões, exigências e quem está sem notícia.
6. **Receber:** parcelas.
7. **Outras tarefas.**

Cada linha tem nome, uma frase do motivo ("há 9 dias sem conferir"), **um** botão principal e "Deixar para amanhã".

**Dados.** Os itens são **calculados** a partir de casos, contatos e lançamentos, não gravados como tarefas. Assim não duplicam entre aparelhos e somem quando a causa some. Guardar só `avisos: { chave: { feito, adiadoAte } }` no próprio registro.

**Regra exata.**

- Função pura `filaDoDia(dados, hoje)`, que pode ser testada no Node, como `motor.js`.
- Chave: `regra:registro:referência`, por exemplo `pericia1:c12:2027-01-20`. Nova data gera nova chave, então o aviso volta.
- Um cliente com vários itens no mesmo bloco aparece uma vez, com "e mais 2".
- Prazo fatal em até 3 dias não pode ser adiado.
- Tarefa ligada ao mesmo assunto não repete o item: exigência com tarefa aberta aparece uma vez só.
- Cliente sem notícia: caso no INSS ou em recurso, com `ultimoContato` há mais de 15 dias em análise ou 30 em recurso [A, apoiado em F5].
- Pontos: quando um item calculado é feito, gravar uma tarefa já concluída, com id igual à chave, para os relatórios não perderem o trabalho.

**Critério.** Com os dados de exemplo, a pessoa cita as três coisas mais urgentes em 10 segundos, sem sair da tela. Recarregar ou abrir em dois aparelhos não duplica nada.

---

### Item 4. Documentos com situação e cobrança por datas

**Problema.** Uma caixa marcada não diz se o papel serve. O dono não sabe quem cobrar hoje.

**Na tela.**

1. Na aba Documentos, cada item tem a situação: **Não pedi, Pedi, Chegou, Refazer, Certo, Cliente não tem**.
2. **Pedir documentos** abre a lista do que falta, com os obrigatórios marcados. O dono escolhe, vê a mensagem e envia.
3. Ao chegar, toca em **Chegou**. Entra na fila "conferir".
4. Na conferência: **Certo** ou **Refazer**, com motivo (cortado, sem foco, faltam páginas, vencido, nome diferente, outro).
5. **Não tem** mostra na hora as outras variações do repertório, da mais forte para a mais fraca.

**Dados.** Em `docs[]`: `st`, `pedidoEm`, `cobrancas`, `chegouEm`, `motivo`, `nomeCliente` (nome simples para usar na mensagem). Manter `ok` para não quebrar o motor.

**Regra exata.**

- `ok = (st === 'certo')`. Só "Certo" sobe a barra. Dados antigos: `ok` verdadeiro vira "certo"; falso vira "nao_pedi".
- Cobrar em dias úteis depois do pedido: 3, 7 e 12. No 12º, a ação é **Ligar**. No 20º, "Decidir se continua" [A].
- O contador reinicia quando chega qualquer documento.
- No máximo **5 itens por mensagem**, obrigatórios primeiro [A]. Pedir 12 papéis de uma vez assusta quem está no celular.
- Documento que "só vale em alguns casos" não entra na lista sem confirmação.
- Uma cobrança por cliente por dia, mesmo com dois casos.

**Critério.** Um documento em "Refazer" não conta na barra. Com 8 pendências, a mensagem traz 5. Quem recebeu pedido na segunda aparece na quinta.

---

### Item 5. Exigência em itens, com datas calculadas

**Problema.** O texto único esconde o que falta. O prazo aparece, mas não a data em que o cliente precisa entregar.

**Na tela.** Ao registrar uma exigência:

1. Duas datas: **quando apareceu no Meu INSS** e **quando você viu**.
2. **O que o INSS pediu**: colar o texto. Cada linha vira um item, que pode ser corrigido.
3. Para cada item, quem resolve: cliente ou eu.
4. O sistema mostra três datas: **cliente entrega até, você envia até, limite do INSS**.
5. Botão **Avisar cliente** com a mensagem `exigencia`.
6. No caso, um cartão fixo no topo: "Exigência: 2 de 3 resolvidos, faltam 11 dias".
7. **Enviada ao INSS** pergunta: "Todos os anexos aparecem na lista?" e pede o comprovante, como link.

**Dados.** `caso.exigencias: [{ id, disponivel, ciencia, limite, limiteManual, itens: [{ t, quem, ok }], prorrogacao: { pedidaEm, novoLimite }, enviadaEm }]`. Pode haver mais de uma por caso.

**Regra exata.**

- Limite = ciência + 30 dias corridos. Exclui o dia da ciência e inclui o último. Se cair em dia sem expediente, o prazo oficial passa ao dia útil seguinte [R, IN 128, arts. 566 e 597 a 599; F4].
- Sem consulta, a ciência é presumida 5 dias depois da disponibilização [R]. Usar a **menor** entre "quando você viu" e "apareceu + 5".
- Por segurança, em dia não útil mostrar as duas: "Vence no domingo, 07/03. O oficial vai para 08/03. Envie até sexta, 05/03." A lista de feriados do sistema só tem os nacionais, sem Carnaval nem feriado local: por isso a data segura é sempre a anterior.
- Cliente entrega até = ciência + 10. Você envia até = ciência + 20 [A]. Se já passaram, usar hoje.
- Avisos quando faltarem 15, 7, 3, 1 e 0 dias.
- Com 7 dias ou menos e item pendente, mostrar **Pedir mais prazo**. A prorrogação de até 30 dias precisa ser pedida antes do vencimento, com justificativa [R, F4]. O limite só muda quando o dono informar a nova data: pedir não é ter.
- Documento que não existe: oferecer "Declarar que não tem e pedir a decisão". Assim sai decisão com motivo, que admite recurso; arquivamento por desistência não admite [R].
- Limite vencido sem envio: aviso vermelho com "pode ser encerrado por desistência" [R, IN 212/2026].

**Critério.** Ciência em 04/01/2027 dá limite em 03/02/2027, cliente até 14/01 e envio até 24/01 (domingo, então 22/01). Pedir prorrogação sem nova data não altera o limite.

---

### Item 6. Decisão que abre o próximo passo

**Problema.** Faltam movimentações comuns, e a decisão não leva a um roteiro.

**Na tela.** Incluir em "O que aconteceu": **Perícia realizada, Faltou à perícia, Concedido em parte, Arquivado por falta de documento, Recurso aceito, Recurso aceito em parte, Recurso negado, Cliente desistiu**. Depois de salvar uma decisão, abre "E agora?":

- **Concedido:** conferir espécie, início (DIB), valor (RMI), fim (DCB) e atrasados › avisar › lançar cobrança (item 11).
- **Concedido em parte:** o mesmo, mais "o que ficou de fora" e o prazo de recurso.
- **Negado:** copiar o motivo da carta › escolher entre recurso, novo pedido ou reanálise › avisar.
- **Arquivado:** novo pedido, sem criar tarefa de recurso.

**Dados.** `caso.decisoes: [{ d, ciencia, resultado, motivo, caminho }]`. Manter `resultado` com o mais recente.

**Regra exata.**

- Recurso: 30 dias corridos da ciência [R]. Avisos no 20º e no 27º dia [R].
- Auxílio-doença negado **só pela análise de documentos**: perguntar isso. Se sim, mostrar também a reanálise em 10 dias. Quem recorre direto perde essa chance [R; F8, Portaria Conjunta 54/2026]. Criar os dois prazos e destacar o menor.
- Novo pedido do mesmo benefício: avisar que só cabe depois da decisão e dos 30 dias do recurso, salvo benefício por incapacidade e revisão [R, IN 128, art. 576-A].
- Benefício com fim marcado (DCB): lembrete 15 dias antes, porque a prorrogação só pode ser pedida nos últimos 15 dias [R]. Hoje o campo existe e nada o lê.
- Recurso negado: abrir o prazo de 30 dias para a segunda instância, com aviso de que não cabe em matéria só médica [R].
- Todos os prazos continuam editáveis, com "confira na carta".

**Critério.** Registrar "Arquivado" não cria tarefa de recurso. DCB em 30/03/2027 gera lembrete em 15/03/2027. Negativa documental mostra 10 e 30 dias.

---

### Item 7. Ronda do Meu INSS

**Problema.** "Consultar agora" é boa, mas limitada a 25, fora do Painel e lenta de usar com muitos casos.

**Na tela.** Botão **Começar a ronda**. Mostra um caso por vez, com contador "3 de 14":

1. Nome, protocolo grande com **Copiar protocolo** e **Copiar CPF**, e link para o Meu INSS.
2. O que estava registrado: situação e última conferência.
3. Quatro botões: **Nada mudou, Em exigência, Perícia marcada, Saiu decisão**. Mais "Não consegui abrir".
4. "Nada mudou" vai para o próximo. Os outros abrem o registro certo e depois voltam à ronda.

**Dados.** `caso.consultado`, `caso.consultas: [{ d, por, r }]` com as últimas 30. Etapa ganha `consultar` (dias).

**Regra exata.**

- Conferir a cada 7 dias. O repertório indica ao menos uma vez por semana [R]; um fornecedor recomenda sincronizar todo dia [F3]. Depois de perícia realizada ou exigência enviada: 3 dias. Recurso: 15 dias. [A nos dois últimos]
- Ordem: primeiro quem passou mais do seu intervalo (`dias sem conferir ÷ intervalo`).
- Amarelo ao chegar no intervalo; vermelho em 1,5 vez.
- "Não consegui abrir" não muda a data de conferência.
- "Saiu decisão" não assume resultado: obriga a escolher [F3].
- Nunca pedir, guardar ou preencher senha. O link é só o endereço público.

**Critério.** Conferir 10 pedidos sem mudança exige 10 cliques em "Nada mudou" e nenhuma troca de tela no sistema. A lista mostra todos, não 25.

---

### Item 8. Contato rápido e próximo passo obrigatório

**Problema.** Contato de anúncio chega só com nome e telefone. O cadastro é longo e, sem caso, a pessoa some.

**Na tela.**

1. Botão **Novo contato** sempre visível. Quatro campos: nome, telefone, campanha, o que a pessoa disse.
2. **Salvar e fazer perguntas** (abre a triagem) ou **Salvar e retornar depois** (pede dia e hora).
3. A pessoa entra em "Novo contato" no CRM, com o pedido "Ainda a definir". Quando o benefício é escolhido, o **mesmo** caso é atualizado.
4. Em Atendimento, todo cartão mostra o próximo passo e a data.
5. Mover para "Desistência" pede um motivo, em um toque.

**Dados.** Contato: `campanha`, `criadoEm` (com hora), `podeChamar`. Caso: `servico: 'definir'`, `proximo: { acao, d, h }`, `motivoPerda`, `respondidoEm`.

**Regra exata.**

- Comparar telefone pelos últimos 10 ou 11 dígitos. Se existir, avisar "Já cadastrado: abrir ficha?". Hoje só o CPF é comparado. Permitir continuar, porque família divide telefone.
- Meta de primeira resposta: 1 hora em horário de trabalho [F6]. Passou disso, sobe para o topo.
- Sem resposta: retornos 1, 3 e 7 dias depois; o último usa `ultimo` e sugere encerrar [A]. As fontes de funil consultadas não dão um número confiável de tentativas.
- `podeChamar: não` esconde todos os botões de retorno.
- Motivos: não respondeu, não se encaixa agora, sem documentos, achou caro, fechou com outro, já tinha pedido, outro. "Não se encaixa agora" oferece o item 15.

**Critério.** Cadastrar leva menos de 20 segundos. Nenhum caso em Atendimento fica sem próximo passo. Escolher o benefício não cria caso duplicado.

---

### Item 9. Conferência antes de protocolar

**Problema.** Dá para registrar o protocolo sem procuração e sem documento obrigatório.

**Na tela.** Botão **Pronto para protocolar?** com três grupos:

- **O sistema confere:** nome completo, CPF, nascimento, telefone, procuração com data, obrigatórios "Certos", nenhum em "Refazer", link da pasta.
- **Você confere:** nome e CPF iguais em todos os papéis; arquivos legíveis, com todas as páginas; tamanho dentro do limite; CNIS conferido em {data}; pedido de mudança da data de entrada incluído, se fizer sentido.
- **Riscos deste benefício:** as três primeiras negativas do repertório, com "como evitar".

Botões: **Copiar dados do pedido** (nome, CPF, nascimento, benefício) e **Protocolei**, que abre a movimentação.

**Dados.** `caso.conferencia: { d, por, itens, pendencias, motivo }`, `caso.cnisEm`.

**Regra exata.**

- Falta em item do sistema não trava, mas muda o botão para "Protocolar mesmo assim" e pede motivo. Pode haver razão para garantir a data de entrada.
- Exceção: procuração ausente aparece em vermelho e primeiro. Sem ela, o INSS abre exigência só para isso [R].
- CNIS com mais de 30 dias: amarelo [A].
- BPC: perguntar a data do CadÚnico. Mais de 24 meses fica vermelho [R].
- Limite de 5 MB por arquivo aparece em fonte secundária [F4]. Mostrar como "confira o limite na tela do Meu INSS", sem fixar.

**Critério.** Protocolar com obrigatório pendente deixa motivo gravado. Caso completo passa em 1 tela.

---

### Item 10. Perícia e avaliação social com lembretes

**Problema.** Há uma tarefa no dia, sem aviso ao cliente antes e sem saber se ele foi.

**Na tela.** No caso, um cartão com tipo, data, hora, local, forma (presencial ou vídeo) e "Cliente confirmou". Em Meu dia, os avisos aparecem com a mensagem pronta. No dia seguinte: **Foi atendido, Faltou, INSS não atendeu**.

**Dados.** `caso.pericias: [{ id, tipo, d, h, local, forma, confirmou, situacao, remarcadaDe, levar }]`. Lista, porque o BPC da pessoa com deficiência tem duas avaliações.

**Regra exata.**

- Avisar ao marcar, 7 dias antes e 1 dia antes. Sem confirmação na véspera: a ação vira **Ligar** [A].
- "O que levar" sai dos documentos médicos do caso, mais documento com foto. Editável.
- Faltou ou não pode ir: mostrar "Remarcação: uma vez, até 7 dias depois da data" [R]. A pesquisa na web não confirmou esse prazo em fonte aberta, e uma notícia recomenda remarcar **antes** da data. Texto na tela: "Remarque o quanto antes, pelo Meu INSS ou 135. Confira o prazo na convocação."
- Segunda remarcação da mesma etapa: aviso vermelho.
- "INSS não atendeu" não conta como remarcação do cliente.
- Vídeo: lembrar que a pessoa pode ter de ir até a agência mesmo assim [F9].
- A mensagem não cita a doença.

**Critério.** Mudar a data cancela os avisos antigos e cria os novos. Perícia e avaliação social aparecem separadas.

---

### Item 11. Plano de honorários que vira parcelas

**Problema.** O valor é um número e a forma é texto livre. Quando o benefício sai, a conta é refeita à mão.

**Na tela.** No caso, **Combinado de pagamento**, copiando o que está no contrato do dono:

1. Entrada: valor e data.
2. Parcelas: quantas, valor, primeiro vencimento.
3. Se der certo: **valor fixo**, **porcentagem dos atrasados** ou **número de mensalidades do benefício**. Pode somar mais de um.
4. Prévia em uma frase: "R$ 300,00 agora, 3 de R$ 200,00 e, se aprovado, 10% dos atrasados".

Ao registrar "Concedido", o sistema pede só o que falta (atrasados, valor mensal, primeira data), mostra a conta e o botão **Lançar parcelas**.

**Dados.** `caso.plano: { entrada, parcelas, exito: [{ tipo, valor }], versao }`; `caso.atrasados`; lançamento com `origemPlano`.

**Regra exata.**

- Contas em centavos. Parcelas: divisão inteira, com os centavos que sobram nas primeiras, como o sistema já faz.
- Id fixo do lançamento, `h-{caso}-{parte}-{n}`: clicar duas vezes não duplica.
- Nada é lançado sem confirmação. Valor lançado pode ser editado.
- Mudar o plano depois só refaz parcela em aberto, mostrando antes e depois.
- Os lançamentos do êxito só nascem com "Concedido" ou "Concedido em parte". Negado não cobra êxito.
- Concessão em parte: não calcular sozinho; pedir o valor-base.
- O campo antigo "Valor cobrado" continua como valor total previsto.
- O sistema não sugere valores nem porcentagens. Só calcula o combinado.

**Critério.** R$ 2.000,00 em 3 dá 666,67, 666,67 e 666,66. 10% de R$ 12.345,67 dá R$ 1.234,57. Clique duplo não cria parcela repetida.

---

### Item 12. Lembretes de pagamento

**Problema.** Vencido aparece no Financeiro, mas sem ação nem histórico.

**Na tela.** Em Meu dia, bloco **Receber**: nome, valor, situação e botão WhatsApp. Ao lado, **Recebi** e **Combinar nova data**.

**Dados.** No lançamento: `avisos: [{ d, tipo }]`, `prometido` (data combinada), `vencOriginal`.

**Regra exata.**

- Lembrar 3 dias antes, no dia, 3 e 10 dias depois; aos 15, a ação é **Conversar**, não outra mensagem [A]. Um exemplo de mercado usa 5 e 1 dia antes, no dia, e 1 a 3, 7, 15 e 30 dias depois [F10]. Aqui reduzi, porque o contato é pessoal.
- Data combinada pausa os avisos até o dia seguinte a ela.
- Uma mensagem por cliente, somando as parcelas vencidas.
- Não calcular multa nem juros.
- Tom de lembrete: nunca citar perda do benefício ou parar o atendimento.

**Critério.** Marcar "Recebi" tira a linha na hora. Data combinada para dia 10 só volta a aparecer no dia 11.

---

### Item 13. Roteiro de triagem por público

**Problema.** Há formulários por benefício, mas o anúncio traz **públicos**: grávida, perto de se aposentar. O dono precisa escolher o benefício antes de saber.

**Na tela.** Em *Quem se encaixa*, botões de público: **Gravidez e bebê, Perto de se aposentar, Doente ou acidentado, BPC, Perdeu alguém da família, Pedido negado**. Modo conversa: uma pergunta por vez, em linguagem falada, com **Não sei** e **Copiar pergunta**. Ao fim, a tela diz: provável, o que confirmar, o que pedir, próximo passo.

**Dados.** `config.roteiros: [{ id, nome, abertura, perguntas, atalhos }]`, usando as perguntas que já existem. Contato: `triagem: { roteiro, em, completa }`.

**Regra exata.**

- Até 8 perguntas antes do primeiro resultado [A]. A ordem depois disso é da função "pergunta que mais ajuda", que já existe.
- **Gravidez e bebê:** já nasceu ou data prevista; adoção ou perda; se trabalha e como; registro ou contribuições; quando parou; roça ou pesca; já pediu; tem a certidão.
- **Perto de se aposentar:** nascimento; sexo no registro; anos pagos; já pagava antes de 11/2019; tempo de roça; trabalho com ruído ou produto perigoso; professor; deficiência; já pediu.
- Sempre perguntar "Você já fez algum pedido ao INSS? O que responderam?". Evita protocolo repetido e revela prazo correndo.
- Se houver negativa, pedir a data **antes** das outras perguntas.
- Resultado para o cliente sem promessa: "Pelo que você contou, vale verificar {benefício}. Preciso confirmar: {itens}." Não mostrar a nota nem a porcentagem ao cliente.

**Critério.** Com 8 respostas, o benefício esperado fica entre os três primeiros nos perfis de `testes/perfis.js`. "Não sei" nunca elimina.

---

### Item 14. Campanhas e funil

**Problema.** "Origem" mostra só casos novos. Não dá para saber qual anúncio traz contrato e dinheiro. As fontes pesquisadas não trazem números confiáveis do nicho, então o dono precisa medir os seus.

**Na tela.** Em Relatórios, uma linha por campanha: contatos, responderam, têm benefício provável, contrato, protocolados, concedidos, recebido, gasto, **custo por contrato**. Clicar em um número abre a lista. Ao lado, os motivos de perda.

**Dados.** `config.campanhas: [{ id, nome, publico, canal, inicio, fim, gastos: { 'AAAA-MM': valor } }]`. "Indicação" e "Passou no local" viram campanhas sem gasto.

**Regra exata.**

- Contar **pessoas**, não casos, e sempre pelo mês em que chegaram. Assim a conversão não mistura quem chegou em meses diferentes.
- Custo por contrato = gasto do período ÷ pessoas do período que assinaram. Sem contrato: mostrar "sem contrato ainda", não zero.
- Com menos de 20 contatos: mostrar números, sem porcentagem, com "poucos dados" [A].
- Contrato = data de contrato ou de fechamento preenchida.
- Não coletar nada do anúncio sozinho: é digitado ou escolhido.

**Critério.** A soma por campanha bate com o total de contatos do período. Cada pessoa aparece em uma campanha só.

---

### Item 15. Retomar na hora certa

**Problema.** Quem ainda não completa os requisitos é perdido, embora seja o público dos anúncios.

**Na tela.** Botão **Chamar no futuro**: data sugerida e motivo. Em Meu dia, aparece como "Chegou a hora de falar com...".

**Dados.** Contato: `retomar: { d, motivo, beneficio }`. Pergunta nova: data prevista do parto.

**Regra exata.**

- Grávida: 28 dias antes da data prevista, quando o salário-maternidade já pode começar [R, Lei 8.213, art. 71], e 7 dias depois dela, para pedir a certidão [A].
- Perto da idade: 90 dias antes do aniversário que completa a idade [A], usando `parametros.json`.
- Sem data calculável: o dono escolhe.
- Só para quem aceitou ser chamado de novo. Se responder que não quer, limpar e marcar `podeChamar: não`.
- Quem não vai virar cliente: depois de 12 meses sem contato, sugerir apagar os dados [A].

**Critério.** Data prevista em 30/04/2027 sugere 02/04/2027. Nada aparece para quem pediu para não ser chamado.

---

## 4. Lista priorizada

Impacto e esforço de 1 (baixo) a 5 (alto). A avaliação é minha.

| Ordem | Item | Impacto | Esforço | Por quê |
| --- | --- | --- | --- | --- |
| 1 | Corrigir quatro defeitos (1) | 5 | 1 | Mostram informação errada hoje |
| 2 | Mensagens de WhatsApp (2) | 5 | 2 | Usado em toda etapa; os demais dependem dele |
| 3 | Meu dia (3) | 5 | 3 | Troca cinco telas por uma |
| 4 | Exigência em itens (5) | 5 | 3 | Perder prazo encerra o pedido |
| 5 | Documentos com situação (4) | 5 | 3 | Onde os casos mais param |
| 6 | Contato rápido (8) | 5 | 2 | Contato pago que some é dinheiro perdido |
| 7 | Decisão com próximo passo (6) | 4 | 3 | Prazos que hoje ninguém vigia |
| 8 | Ronda do Meu INSS (7) | 4 | 2 | Trabalho diário mais repetitivo |
| 9 | Conferência antes de protocolar (9) | 4 | 2 | Evita exigência |
| 10 | Perícia com lembretes (10) | 4 | 2 | Falta pode encerrar o pedido |
| 11 | Plano de honorários (11) | 4 | 3 | Tira a conta da mão |
| 12 | Roteiro por público (13) | 4 | 3 | Liga o anúncio à triagem |
| 13 | Lembretes de pagamento (12) | 3 | 1 | Simples depois dos itens 2 e 3 |
| 14 | Campanhas e funil (14) | 3 | 3 | Precisa de alguns meses de dados |
| 15 | Retomar na hora certa (15) | 3 | 2 | Aproveita quem ainda não pode pedir |

**Entregas sugeridas:** primeiro 1 a 3; depois 4 a 6; depois 7 a 10; por fim 11 a 15.

**Menos menu.** São 14 telas. Sugestão [A]: usar cinco no dia a dia, **Meu dia, Contatos e triagem, Casos, INSS, Dinheiro**, e deixar o resto em "Mais". Prazos e a ronda ficam em INSS. CRM e Casos viram duas vistas da mesma tela.

**Cuidados na mudança.**

- Os campos novos são opcionais. Um backup antigo precisa abrir sem erro.
- Converter ao ler, sem regravar tudo de uma vez.
- Cada caso é um documento só. Limitar as listas que crescem: 30 consultas, 200 mensagens.
- Avisos só aparecem com o sistema aberto. Deixar isso escrito em Meu dia.

---

## 5. O que não fazer agora

- **Integração ou leitura automática do Meu INSS ou WhatsApp.** Fora do limite técnico. A ronda resolve bem.
- **Envio em massa.** O texto pronto é para conversa individual, conferida por uma pessoa.
- **Guardar arquivos ou senhas.** Só links. Nenhum campo para senha gov.br.
- **Modelos de procuração ou contrato embutidos.** O dono usa os dele.
- **Área do cliente.** Exige acesso separado e servidor. A mensagem dá a notícia.
- **Calcular atrasados, renda ou juros sozinho.** O dono informa o valor; o sistema só aplica o combinado.
- **Chance de aprovação para o cliente.** A barra mede papel reunido, não resultado.
- **Mais pontos e metas.** Para quem trabalha sozinho, ajudam pouco. Podem ficar escondidos com um usuário só.
- **Construtor de automações.** Regras fixas com dias editáveis bastam.
- **Prazo de análise do INSS como prazo oficial.** O repertório não confirmou se o acordo de 30 a 90 dias ainda vale. No máximo, mostrar "tempo de referência".

---

## 6. Fontes

Acesso em 28/12/2026. A maioria é de empresas que vendem software: servem para ver práticas, não como prova de resultado. As páginas foram lidas por ferramenta que resume o conteúdo.

- **[F1]** IEPREV, ficha do cliente, triagem e histórico: https://www.ieprev.com.br/blog/gestao-de-escritorio-de-advocacia-previdenciaria-ficha-do-cliente-triagem-e-historico
- **[F2]** ADVBOX, software previdenciário: https://advbox.com.br/blog/software-previdenciario/
- **[F3]** ADVBOX, acompanhamento de protocolo: https://advbox.com.br/blog/acompanhamento-protocolo-inss/
- **[F4]** ADVBOX, cumprimento de exigência: https://advbox.com.br/blog/cumprimento-de-exigencia-inss/
- **[F5]** Desmistificando, comunicação com clientes: https://desmistificando.com.br/dores-comunicacao-advocacia-solucoes/
- **[F6]** Oldroyd, McElheran e Elkington, *The Short Life of Online Sales Leads*, HBR, 2011 (números vistos no resumo da busca, não no artigo completo): https://scholarsarchive.byu.edu/facpub/9711
- **[F7]** WhatsApp, link de conversa: https://faq.whatsapp.com/5913398998672934/?locale=pt_BR
- **[F8]** Correio 24 Horas, reanálise em 10 dias, Portaria Conjunta 54/2026: https://www.correio24horas.com.br/brasil/inss-segurado-tem-10-dias-para-pedir-reanalise-de-auxilio-doenca-negado-sem-pericia-presencial-1126
- **[F9]** Correio da Manhã, teleperícia (visto só no resultado da busca): https://www.correiodamanha.com.br/economia/previdencia/2026/04/275769-telepericia-do-inss-ganha-regras-e-passa-a-ser-permanente.html
- **[F10]** Asaas, régua de cobrança: https://blog.asaas.com/regua-de-cobranca/
- **[R]** `conhecimento/relatorios/cnis-processo.md` (seções 6 a 8, 11 e 12.6), `incapacidade.md`, `bpc.md` e `maternidade.md`.

**Não confirmado, conferir antes de fixar na tela:** prazo de 7 dias para remarcar perícia; limite de 5 MB por arquivo; se os prazos de análise do acordo do STF seguem valendo; números de conversão e custo por contrato no nicho.
