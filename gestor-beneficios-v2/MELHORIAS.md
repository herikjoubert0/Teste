# Versão 2: o que mudou

Três estudos em `estudo/` (visual, prática e uso) foram reunidos aqui. A versão 1 (`gestor-beneficios/`) não foi alterada.

## No dia a dia
- **Meu dia**: abre com a fila do que fazer, montada sozinha: prazo fatal, perícia, cliente sem resposta, documento que não chegou, pedido para conferir, parcela vencida. Cada item tem um botão. O que pode esperar tem "Amanhã".
- **Mensagens de WhatsApp prontas** (15 assuntos), preenchidas com os dados do caso. Abre a conversa ou copia o texto, e fica anotado quando você diz que enviou. Os textos mudam em Configurações, Mensagens.
- **Ronda do Meu INSS**: um pedido por vez, protocolo grande para copiar e botões para o que apareceu.
- **Exigência em itens**: o que é do cliente e o que é seu, com três datas.
- **Documentos com situação**: não pedi, pedi, chegou, refazer, certo, cliente não tem.
- **Contato rápido**, campanha do anúncio e data para falar de novo.
- **Depois de registrar**, o sistema mostra o que fez, o próximo passo e "Desfazer tudo".
- **Antes de protocolar**, mostra o que falta.
- **Triagem por público** e formulário grande em partes.

## Visual
- Menu em quatro grupos com ícones; no celular, barra embaixo.
- Vermelho para o que pede atenção de verdade: prazo, atraso ou falta.
- Trilho que mostra quantos requisitos foram confirmados; barra de chance sempre à vista.
- Blocos por área, quadro do CRM sem coluna cortada, modo escuro revisto.

## Defeitos corrigidos (existem na versão 1)
1. Documentos marcados para um cliente entravam no caso de outro.
2. Abrir caso sem cliente cadastrado perdia o benefício e as respostas.
3. Bloco achado pela busca abria vazio; busca falhava com ponto, plural ou nome fora de ordem.
4. O primeiro toque depois de digitar um número não valia.
5. Recarregar ou limpar apagava as respostas.
6. Editar um documento apagava a ligação dele com o benefício.
7. Uma anotação contava como conferência no Meu INSS.
8. O filtro "Pedido" não achava casos do repertório.
9. Tarefas velhas continuavam abertas depois da decisão.
10. Trocar o tipo da movimentação apagava o protocolo digitado.

## Ficou de fora
- Uma pergunta por vez no celular (ficou por partes) e filtros recolhidos em Casos.
- Aviso automático de cobrança e envio em massa de mensagens.
- Não testado: celular real, leitor de tela, ditado real e banco da nuvem com dados de verdade.

## Trazer os dados da versão 1
Na 1: Configurações, Dados e backup, Baixar backup. Na 2: mesma tela, Restaurar backup.

## Testes
`node testes/rotina.js` e `node testes/teste.js`.

O repertório (`js/repertorio.js`) é gerado em `gestor-beneficios/conhecimento/`; ao atualizar lá, copie para cá.

## Formulários por link
Menu Formulários. O cliente abre a página `formulario-cliente/` (artefato separado, sem banco), responde e envia pelo próprio WhatsApp. A mensagem termina com um código, lido em "Recebi respostas". Ao mudar o repertório, rode `node formulario-cliente/gerar.js`. Teste: `node testes/links.js`.
A página do cliente só abre para outras pessoas depois que o dono a compartilha com quem tem o link.
