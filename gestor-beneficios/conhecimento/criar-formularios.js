// node conhecimento/criar-formularios.js  ->  grava conhecimento/formularios.json
// Os textos das perguntas ficam aqui. As perguntas de cada formulário individual saem das regras do benefício.
const fs = require('fs'), p = require('path'), M = require('../js/motor.js'), l = f => JSON.parse(fs.readFileSync(p.join(__dirname, f), 'utf8'));
const bens = fs.readdirSync(__dirname).filter(f => f.endsWith('.json') && !['parametros.json', 'formularios.json'].includes(f)).flatMap(f => l(f).beneficios);

// ---------- condições ----------
const v = (id, op, n) => ({ v: id, op, n }), eq = (id, n) => v(id, '==', n), dif = (id, n) => v(id, '!=', n), em = (id, ...n) => v(id, 'em', n);
const e = (...x) => ({ todas: x.flatMap(k => k.todas || [k]) }), ou = (...x) => ({ alguma: x.flatMap(k => k.alguma || [k]) }), nao = x => ({ nao: x });
const sm = x => ({ param: 'salario_minimo', x }), sim = id => eq(id, true);
// Perto de alguma aposentadoria: a menor idade é 52 (professora) e o menor tempo sem idade é 25 anos. Quem nunca contribuiu não precisa detalhar.
const APOS = e(ou(v('idade', '>=', 52), v('tempo_contribuicao', '>=', 25)), ou(dif('trabalho', 'nunca'), v('meses_contribuidos', '>', 0), v('tempo_contribuicao', '>', 0)));
const RURAL = ou(sim('rural_agora'), v('anos_rural', '>', 0), v('anos_campo_total', '>', 0), em('trabalho', 'rural_familia', 'rural_empregado'));
const NOCIVO = v('anos_especial', '>', 0), PCD = dif('deficiencia', 'nao'), DOENTE = dif('incapacidade', 'nao');
const SEM_VINCULO = em('trabalho', 'mei', 'autonomo', 'desempregado');
const BEBE = dif('maternidade', 'nao'), NASCEU = em('maternidade', 'parto', 'adocao', 'aborto', 'natimorto'), MAE = e(em('maternidade', 'gestante', 'parto', 'aborto', 'natimorto'), eq('sexo', 'F'));
const CATEGORIA = e(em('maternidade', 'parto', 'aborto', 'natimorto'), eq('sexo', 'F'), v('maternidade_meses', '>', 4));
// Quem tem carteira ou roça no dia do parto está coberto: não precisa contar os meses parados.
const PARADA = e(BEBE, nao(e(em('trabalho', 'clt', 'domestico', 'avulso', 'rural_empregado', 'rural_familia'), ou(em('maternidade', 'gestante', 'adocao'), v('maternidade_meses', '<=', 4)))));
const PAI = e(BEBE, ou(eq('sexo', 'M'), eq('maternidade', 'adocao')));
const SALFAM = e(ou(em('trabalho', 'clt', 'domestico', 'avulso', 'rural_empregado'), eq('recebe', 'inss')), v('salario', '<=', { param: 'baixa_renda' })), TEMFILHO = ou(v('filhos_menores14', '>=', 1), sim('fam_dependente_invalido'));
const JABPC = em('bpc_situacao', 'ativo', 'notificado', 'bloqueado', 'suspenso', 'cessado'), CORTE = em('bpc_situacao', 'notificado', 'bloqueado', 'suspenso', 'cessado');
const BPC = ou(v('idade', '>=', 65), sim('impedimento_2anos'), JABPC);
const MORTO = ou(sim('morte'), sim('morte_presumida')), FAMILIAR = ou(sim('morte'), sim('morte_presumida'), sim('preso')), PRESO = sim('preso');
const CASAL = em('parentesco', 'conjuge', 'companheiro', 'ex_com_pensao'), FILHO = em('parentesco', 'filho_menor21', 'filho_invalido'), PAIS_IRMAO = em('parentesco', 'pai_mae', 'irmao');

// ---------- seções e perguntas, na ordem da conversa ----------
const secoes = [], perguntas = []; let sec;
const S = (id, titulo) => { sec = id; secoes.push({ id, titulo }); };
const q = (tipo, id, texto, ajuda = '', mostrar = null, opcoes) => perguntas.push({ id, texto, tipo, ...(opcoes ? { opcoes } : {}), ajuda, secao: sec, mostrar });
const sn = (...a) => q('sim_nao', ...a), num = (...a) => q('numero', ...a), op = (id, texto, ajuda, mostrar, ...o) => q('opcao', id, texto, ajuda, mostrar, o);

S('pessoa', 'Dados da pessoa');
op('sexo', 'A pessoa é mulher ou homem?', 'Vale o que está no documento hoje.', null, ['F', 'Mulher'], ['M', 'Homem']);
num('idade', 'Quantos anos a pessoa tem?', 'Só os anos completos já servem. Se faltar pouco para mudar, use vírgula: 59 anos e 6 meses = 59,5. Bebê com menos de 1 ano: 0.');

S('trabalho', 'Trabalho e contribuições');
op('trabalho', 'Como a pessoa trabalha ou paga o INSS hoje?', 'Marque a situação de hoje. Se tem mais de uma, escolha a principal.', null, ['clt', 'Carteira assinada, na cidade'], ['domestico', 'Doméstico(a) com registro'], ['avulso', 'Avulso, por sindicato ou porto'], ['mei', 'MEI'], ['autonomo', 'Por conta própria, sem ser MEI'], ['facultativo', 'Não trabalha, mas paga o INSS'], ['rural_familia', 'Roça ou pesca, com a família'], ['rural_empregado', 'Empregado(a) de fazenda, com carteira'], ['servidor', 'Servidor público com previdência própria'], ['desempregado', 'Já trabalhou, mas hoje está sem trabalho'], ['nunca', 'Nunca trabalhou nem pagou o INSS']);
num('meses_sem_contribuir', 'Há quantos meses a pessoa parou de pagar o INSS?', 'Conte desde o último mês pago ou o último mês com carteira. Se está em dia, escreva 0. Veja no extrato CNIS, no Meu INSS.', em('trabalho', 'mei', 'autonomo', 'facultativo', 'desempregado'));
num('salario', 'Quanto a pessoa ganha por mês, sem descontos?', 'Só o ganho dela, em reais. Se não ganha nada, escreva 0.');
sn('antes_reforma', 'A pessoa já trabalhava ou pagava o INSS até 13/11/2019?', 'Vale carteira, carnê, MEI e roça. É a data da reforma da Previdência e muda as regras.');
num('meses_contribuidos', 'Quantos meses a pessoa já pagou ao INSS na vida toda?', 'Some os meses do extrato CNIS, no Meu INSS. Conte cada mês uma vez só. Se nunca pagou, escreva 0.');
num('tempo_contribuicao', 'Quantos anos de contribuição a pessoa tem hoje?', 'No Meu INSS, abra "Simular aposentadoria". Use vírgula: 30 anos e 6 meses = 30,5. Se nunca pagou, escreva 0.');
num('tempo_na_reforma', 'Quantos anos de contribuição a pessoa já tinha em 13/11/2019?', 'Conte só até essa data. 28 anos e 3 meses = 28,25.', sim('antes_reforma'));
num('idade_na_reforma', 'Quantos anos de idade a pessoa tinha em 13/11/2019?', 'Aqui é a idade, não o tempo de contribuição. 60 anos e 6 meses = 60,5.', e(sim('antes_reforma'), v('idade', '>=', 67)));
sn('cumpriu_ano_anterior', 'A pessoa já tinha completado tudo para se aposentar até 31 de dezembro do ano passado?', 'A idade e os pontos sobem todo ano. Quem fechou tudo antes guarda o direito, mesmo pedindo depois.', e(sim('antes_reforma'), v('tempo_contribuicao', '>=', 25)));
op('contribuicao_reduzida', 'A pessoa já pagou o INSS com valor reduzido, de 5% ou 11%?', 'Quem é ou foi MEI pagou 5%. No CNIS, o plano de 11% costuma aparecer com a sigla IREC-LC123.', APOS, ['nao', 'Não'], ['mei5', 'Sim, como MEI (5%)'], ['simples11', 'Sim, no plano de 11%'], ['baixarenda5', 'Sim, como baixa renda sem trabalho (5%)'], ['nao_sei', 'Não sei']);
sn('reduzida_complementada', 'A pessoa já pagou a diferença desses meses, até chegar a 20%?', 'Só faz falta em aposentadoria por tempo de contribuição. Por idade, não precisa.', e(APOS, dif('contribuicao_reduzida', 'nao')));
sn('vinculo_com_problema', 'Algum emprego da pessoa está com falha no CNIS?', 'Só emprego: sem data de saída, sem salários, fora do extrato ou ganho na Justiça do Trabalho. Compare a carteira com o CNIS.', APOS);
sn('meses_abaixo_minimo', 'De novembro de 2019 para cá, a pessoa ganhou menos de um salário mínimo em algum mês?', 'Pense nos ganhos do mês, somando tudo. Acontece em meio período, contrato intermitente e mês de entrada ou saída. Se todos já foram acertados, marque "Não".', APOS);
sn('contribuicao_atraso', 'A pessoa pagou, ou quer pagar, contribuição de autônomo em atraso?', 'Mês pago em atraso pode contar no tempo e não contar na carência.', APOS);
sn('tempo_servidor', 'A pessoa já foi servidor público com previdência própria?', 'De prefeitura, estado ou União. Esse tempo só entra no INSS com a certidão do órgão (CTC).', APOS);
sn('tempo_militar', 'A pessoa prestou serviço militar?', 'Conta como tempo, se não foi usado em outra aposentadoria.', APOS);
sn('tempo_exterior', 'A pessoa já pagou previdência em outro país?', 'Só soma se o Brasil tiver acordo com esse país.', APOS);
sn('recebeu_incapacidade', 'A pessoa já recebeu, em algum momento, auxílio-doença ou aposentadoria por invalidez?', 'Vale benefício antigo. Esse período pode contar no tempo.', APOS);

S('recebe', 'Benefícios que a pessoa já recebe ou recebeu');
op('recebe', 'A pessoa recebe algum benefício hoje?', 'INSS é aposentadoria, pensão ou auxílio. BPC é o salário mínimo pago ao idoso ou à pessoa com deficiência. Bolsa Família não entra aqui.', null, ['nao', 'Não recebe'], ['inss', 'Sim, do INSS'], ['bpc', 'Sim, o BPC/LOAS'], ['outro', 'Sim, de outro lugar']);
op('beneficio_atual', 'Se recebe do INSS: qual é o benefício hoje?', 'Veja no extrato de pagamento, no Meu INSS. Se não recebe, marque "Nenhum". BPC é "Outro benefício".', null, ['nenhum', 'Nenhum'], ['aux_incapacidade', 'Auxílio-doença'], ['apos_incapacidade', 'Aposentadoria por invalidez'], ['outra_aposentadoria', 'Outra aposentadoria'], ['auxilio_acidente', 'Auxílio-acidente'], ['outro', 'Outro benefício']);
num('dias_para_fim', 'Quantos dias faltam para o auxílio-doença acabar?', 'Veja a data de fim (DCB) na carta ou no Meu INSS. Se já acabou, use o sinal de menos: acabou há 10 dias = -10.', eq('beneficio_atual', 'aux_incapacidade'));
sn('precisa_ajuda', 'A pessoa precisa de ajuda de alguém todos os dias?', 'Para comer, tomar banho, se vestir ou andar, por exemplo. O aposentado por invalidez pode ganhar 25% a mais.', eq('beneficio_atual', 'apos_incapacidade'));
num('anos_recebendo', 'Se é aposentado(a) pelo INSS: há quantos anos caiu o primeiro pagamento da aposentadoria?', 'A revisão da aposentadoria deve ser pedida em até 10 anos.', eq('recebe', 'inss'));
op('bpc_situacao', 'A pessoa recebe ou já recebeu o BPC/LOAS?', 'Se recebe ou recebeu, veja no Meu INSS como o benefício está agora.', null, ['nunca', 'Nunca recebeu'], ['ativo', 'Recebe normalmente'], ['notificado', 'Recebe, mas chegou aviso do INSS'], ['bloqueado', 'O dinheiro está bloqueado no banco'], ['suspenso', 'Está suspenso'], ['cessado', 'Foi cortado (cessado)']);
op('bpc_motivo_corte', 'Qual foi o motivo do aviso, bloqueio ou corte do BPC?', 'Está na carta ou no aviso do Meu INSS. O INSS é obrigado a informar pelo 135.', CORTE, ['cadunico', 'CadÚnico vencido ou não feito'], ['renda', 'Renda acima do limite'], ['cadastro', 'Dados diferentes ou suspeita de erro'], ['biometria', 'Falta de biometria'], ['reavaliacao', 'Faltou ou não passou na nova avaliação da deficiência'], ['trabalho', 'Começou a trabalhar'], ['saque', 'Ficou mais de 60 dias sem sacar'], ['nao_sei', 'Não sei']);
num('bpc_dias_corte', 'Há quantos dias a pessoa soube do aviso, bloqueio ou corte do BPC?', 'Conte do fato mais recente. Quase todos os prazos são de 30 dias.', CORTE);

S('familia', 'Família e filhos');
op('maternidade', 'Nos últimos 5 anos houve gravidez, bebê, adoção ou perda de bebê?', 'Responda pela mãe, pelo pai ou por quem adotou. Se houve mais de um caso, use o mais recente.', null, ['nao', 'Não'], ['gestante', 'Está grávida, ou o bebê do pai ainda não nasceu'], ['parto', 'O bebê nasceu'], ['adocao', 'Adotou ou tem guarda para adotar'], ['aborto', 'Sofreu aborto'], ['natimorto', 'O bebê nasceu sem vida']);
num('maternidade_meses', 'Há quantos meses foi o parto, a perda ou a adoção?', 'Menos de 1 mês: 0. Quem adotou conta da data da guarda ou da adoção.', NASCEU);
op('mat_categoria_evento', 'No dia do parto ou da perda, como a mãe trabalhava ou pagava o INSS?', 'O INSS olha a situação daquele dia, não a de hoje.', CATEGORIA, ['clt', 'Carteira assinada, na cidade ou na fazenda'], ['domestico', 'Doméstica com registro'], ['avulso', 'Avulsa, por sindicato'], ['mei', 'MEI'], ['autonomo', 'Por conta própria, sem ser MEI'], ['facultativo', 'Não trabalhava, mas pagava o INSS'], ['rural_familia', 'Roça ou pesca, com a família'], ['parada', 'Sem trabalhar e sem pagar o INSS']);
op('mat_tipo_emprego', 'Como é (ou era) esse emprego com carteira?', 'Isso define quem paga o salário-maternidade: a empresa ou o INSS.', e(MAE, ou(em('trabalho', 'clt', 'rural_empregado'), e(CATEGORIA, eq('mat_categoria_evento', 'clt')))), ['comum', 'Empresa comum, contrato normal'], ['patrao_mei', 'O patrão é MEI'], ['intermitente', 'Contrato intermitente (só quando chamam)'], ['parcial', 'Meio período, ganhando menos de um salário mínimo']);
num('mat_meses_parada', 'No dia do parto, da perda ou da adoção, há quantos meses a pessoa estava sem pagar o INSS?', 'Conte do último mês pago ou trabalhado até aquele dia. Em dia: 0. Se o bebê não nasceu, conte até a data prevista.', PARADA);
sn('mat_desemprego_provado', 'Depois do último emprego antes do bebê, a pessoa recebeu seguro-desemprego ou se cadastrou no SINE?', 'Isso pode dar mais 12 meses de proteção no INSS.', e(PARADA, v('mat_meses_parada', '>', 13)));
sn('mat_mais_120', 'Antes do bebê, a pessoa já tinha pago mais de 120 meses (10 anos) sem ficar muito tempo parada?', 'A parada longa é a que faz perder a proteção do INSS. Pode dar mais 12 meses de proteção.', e(PARADA, v('mat_meses_parada', '>', 13)));
sn('mat_filiada_antes', 'A primeira contribuição da mãe ao INSS foi paga antes do parto ou da perda?', 'Para MEI, autônoma ou quem paga sem trabalhar. Veja no CNIS o dia do pagamento, não só o mês pago.', e(MAE, ou(em('trabalho', 'mei', 'autonomo', 'facultativo'), e(CATEGORIA, em('mat_categoria_evento', 'mei', 'autonomo', 'facultativo')))));
sn('mat_afastada', 'A pessoa parou, ou vai parar, de trabalhar para cuidar do bebê ou se recuperar?', 'Quem continua no mesmo trabalho não recebe por esses dias.', BEBE);
sn('mat_ja_recebeu', 'Alguém já recebeu salário-maternidade por esse mesmo bebê, perda ou adoção?', 'Vale o pago pela empresa, pelo INSS, pelo serviço público ou em acordo trabalhista.', BEBE);
sn('mat_guarda_para_adocao', 'A adoção já saiu, ou o papel da Justiça diz que a guarda é para adotar?', 'Guarda comum, como a de avó ou tia, não dá direito.', eq('maternidade', 'adocao'));
sn('mat_adocao_crianca', 'A criança tinha menos de 12 anos no dia da adoção ou da guarda?', '', eq('maternidade', 'adocao'));
sn('mat_internacao', 'A mãe ou o bebê ficou mais de 2 semanas no hospital por causa do parto?', 'Some os dias de internação e guarde o relatório do hospital.', em('maternidade', 'parto', 'natimorto', 'adocao'));
sn('mat_zika', 'A criança tem deficiência permanente causada pelo vírus Zika na gravidez?', '', em('maternidade', 'parto', 'adocao'));
sn('mat_beneficio_ativo', 'O salário-maternidade já foi aprovado e ainda está sendo pago?', 'O pedido de mais tempo só pode ser feito antes de o benefício acabar.', e(em('maternidade', 'parto', 'natimorto', 'adocao'), ou(sim('mat_internacao'), sim('mat_zika'))));
sn('pat_evento_2027', 'O nascimento, a adoção ou a guarda é de 01/01/2027 em diante?', 'O salário-paternidade pago pelo INSS só começa nessa data. Se o bebê não nasceu, use a data prevista.', PAI);
sn('pat_impedimento', 'A Justiça proibiu quem vai pedir de chegar perto da família, ou decidiu que houve abandono?', 'Medida protetiva por violência ou decisão de abandono material tira o salário-paternidade. Pergunte em particular.', e(PAI, sim('pat_evento_2027')));
num('filhos_menores14', 'Quantos filhos de até 14 anos a pessoa tem?', 'Conte também enteado e menor sob tutela. Se não tem, escreva 0.');
sn('fam_dependente_invalido', 'A pessoa tem filho ou enteado com 14 anos ou mais que é inválido?', 'Não tem limite de idade, mas a perícia do INSS precisa confirmar.', SALFAM);
sn('fam_filho_ate6', 'Algum dos filhos tem até 6 anos?', 'Se sim, a caderneta de vacinação é pedida.', e(SALFAM, dif('trabalho', 'domestico'), TEMFILHO));
sn('fam_filho_escola', 'Algum dos filhos tem entre 4 e 14 anos?', 'Se sim, a prova de que vai à escola é pedida.', e(SALFAM, dif('trabalho', 'domestico'), TEMFILHO));
op('fam_aposentado', 'A pessoa é aposentada? De que tipo?', 'Serve para o salário-família: em alguns tipos ele só é pago a partir de certa idade.', e(SALFAM, TEMFILHO), ['nao', 'Não é aposentada'], ['incapacidade', 'Por invalidez'], ['rural_idade', 'Por idade, como trabalhador rural'], ['outra', 'Outra aposentadoria']);

S('saude', 'Saúde, acidente e deficiência');
op('incapacidade', 'A pessoa está sem poder trabalhar por doença ou acidente?', 'Vale o que o médico escreveu. "De vez" é quando não há previsão de voltar.', null, ['nao', 'Não'], ['temporaria', 'Sim, por um tempo'], ['permanente', 'Sim, de vez']);
sn('acidente', 'A pessoa sofreu algum acidente que causou esse problema de saúde?', 'De qualquer tipo: trânsito, queda, em casa, no esporte ou no trabalho.');
sn('sequela', 'A pessoa ficou com sequela que atrapalha o trabalho?', 'Sequela é o problema que ficou depois do tratamento, mesmo pequeno: menos força, menos movimento, perda de audição.');
sn('nexo_trabalho', 'A doença ou o acidente tem ligação com o trabalho?', 'Vale acidente no serviço ou no caminho, e doença causada ou piorada pelo trabalho.', ou(DOENTE, sim('sequela')));
op('categoria_no_acidente', 'No dia do acidente, ou quando a doença do trabalho começou, o que a pessoa era?', 'Vale a situação daquele dia, não a de hoje.', ou(sim('sequela'), e(DOENTE, sim('nexo_trabalho'))), ['clt', 'Empregado(a) com carteira, na cidade ou na fazenda'], ['domestico', 'Doméstico(a) com registro'], ['avulso', 'Avulso, por sindicato ou porto'], ['rural_familia', 'Roça ou pesca, com a família'], ['mei_autonomo', 'MEI, autônomo ou empresário'], ['facultativo', 'Não trabalhava, mas pagava o INSS'], ['desempregado', 'Sem trabalho, depois de um emprego com carteira'], ['nenhuma', 'Não tinha ligação com o INSS']);
num('dias_afastado', 'Quantos dias de afastamento o atestado dá, ao todo?', 'Some os atestados seguidos da mesma doença. O INSS só paga acima de 15 dias.', DOENTE);
sn('atestado_ok', 'O atestado está completo e fácil de ler?', 'Precisa ter nome, data, doença ou CID, assinatura e registro do médico ou dentista, sem rasura.', DOENTE);
sn('doenca_grave', 'A doença está na lista das graves, que não exigem 12 meses pagos?', 'Exemplos: câncer, AIDS, tuberculose, cardiopatia grave, doença grave do rim ou do fígado, Parkinson, esclerose múltipla, AVC agudo e gravidez de alto risco. Confira a lista do INSS.', DOENTE);
op('doenca_antes_inss', 'A doença já existia antes de a pessoa começar, ou voltar, a pagar o INSS?', 'Ter a doença antes não tira o direito. O que tira é já não poder trabalhar antes de pagar.', DOENTE, ['nao', 'Não, veio depois'], ['agravou', 'Já existia, mas piorou depois'], ['ja_incapaz', 'Já existia e já não podia trabalhar']);
const CARENCIA = e(DOENTE, v('meses_contribuidos', '>=', 12), dif('acidente', true), dif('nexo_trabalho', true), dif('doenca_grave', true));
sn('perdeu_qualidade', 'A pessoa ficou muito tempo sem pagar o INSS e depois voltou a pagar?', 'Em regra, mais de 12 meses parada (6 para quem paga sem trabalhar). Nesse caso ela perde a proteção e precisa recuperar.', CARENCIA);
num('meses_apos_volta', 'Quantos meses a pessoa já pagou depois que voltou?', 'São precisos 6 meses pagos para aproveitar os antigos.', e(CARENCIA, sim('perdeu_qualidade')));
const GRACA = e(DOENTE, SEM_VINCULO, v('meses_sem_contribuir', '>', 13));
sn('mais_120', 'Antes de adoecer, a pessoa já tinha pago mais de 120 meses (10 anos) sem ficar muito tempo parada?', 'Isso pode dar mais 12 meses de proteção no INSS depois que ela parou de pagar.', GRACA);
sn('desemprego_provado', 'Depois de perder o trabalho e antes de adoecer, a pessoa recebeu seguro-desemprego ou se cadastrou no SINE?', 'Isso pode dar mais 12 meses de proteção no INSS.', GRACA);
sn('outra_funcao', 'O médico diz que a pessoa pode aprender outro tipo de trabalho?', 'Se sim, o caminho costuma ser a reabilitação do INSS, e não a aposentadoria.', DOENTE);
num('dias_documental', 'Quantos dias de auxílio-doença a pessoa já recebeu só com documentos, sem perícia?', 'É o pedido chamado Atestmed. O limite é de 90 dias somados. Se nunca recebeu assim, escreva 0.', DOENTE);
sn('preso_fechado_segurado', 'A própria pessoa doente está presa em regime fechado?', 'Aqui é quem pede o auxílio, não um familiar.', DOENTE);
op('ultima_resposta', 'Qual foi a última resposta do INSS sobre auxílio-doença ou invalidez?', 'Está no Meu INSS, em "Consultar pedidos". Só pedidos por doença ou acidente.', DOENTE, ['nenhuma', 'Nunca pediu'], ['concedido', 'Foi aprovado'], ['negado_documento', 'Negado só pelos documentos (Atestmed)'], ['negado_pericia', 'Negado na perícia'], ['negado_administrativo', 'Negado por falta de contribuição, falta à perícia ou documento'], ['cessado', 'Recebia e foi encerrado']);
num('dias_da_negativa', 'Há quantos dias a pessoa soube que o auxílio foi negado ou encerrado?', 'Até 10 dias cabe pedir nova análise do Atestmed. Até 30 dias cabe recurso.', e(DOENTE, em('ultima_resposta', 'negado_documento', 'negado_pericia', 'negado_administrativo', 'cessado')));
sn('impedimento_2anos', 'A pessoa tem um problema de saúde ou deficiência que dura, ou vai durar, 2 anos ou mais?', 'Pode ser do corpo, da mente, da visão, da audição ou autismo, e precisa dificultar a vida no dia a dia.');
op('deficiencia', 'A pessoa tem deficiência? De que grau?', 'Quem decide o grau é o INSS, na avaliação. Se tem deficiência mas não conhece o grau, marque "Tem, mas não sei o grau".', null, ['nao', 'Não tem'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave'], ['nao_sei', 'Tem, mas não sei o grau']);
num('anos_deficiencia', 'Quantos anos a pessoa pagou o INSS já tendo a deficiência?', 'Conte só o tempo pago depois que a deficiência começou. Se nunca pagou, escreva 0.', PCD);
sn('deficiencia_mudou', 'A deficiência começou depois do primeiro trabalho, ou mudou de grau com o tempo?', 'Nesse caso o INSS faz uma conta para juntar os períodos.', PCD);
sn('prova_antiga_deficiencia', 'A pessoa tem papel antigo que mostre quando a deficiência começou?', 'Prontuário, exame, papel da escola, perícia do INSS ou certificado de reservista.', PCD);

S('renda', 'Renda da casa e BPC');
num('renda_por_pessoa', 'Quanto dá a renda da casa por pessoa, por mês?', 'Some o que todos ganham e divida pelo número de pessoas da família que moram juntas. Em reais. Sem renda: 0.');
sn('cadunico', 'O CadÚnico da família está em dia?', 'Precisa ter sido feito ou atualizado nos últimos 2 anos, com o CPF de todos. Veja no CRAS ou no aplicativo do CadÚnico.');
sn('bpc_bolsa_familia', 'A família recebe Bolsa Família?', 'Esse valor entra na conta da renda do BPC. O INSS pode refazer a conta se a pessoa aceitar sair do programa quando o BPC for aprovado.', e(v('renda_por_pessoa', '>', sm(0.25)), v('renda_por_pessoa', '<=', sm(0.5))));
sn('bpc_gasto_saude', 'A pessoa paga todo mês por remédio, fralda, tratamento ou alimento especial que o SUS não dá?', 'Só conta gasto de sempre, com receita médica e prova de que o SUS não fornece.', e(BPC, v('renda_por_pessoa', '<=', sm(0.5))));
sn('bpc_biometria', 'A pessoa já tem a digital cadastrada na nova identidade (CIN), no título de eleitor ou na CNH?', 'Título e CNH só servem se a digital foi colhida até 30/04/2026. Se não tem, faça a CIN. Vale também a do responsável legal.', e(BPC, v('idade', '<=', 80)));
op('bpc_moradia', 'Onde a pessoa vive hoje?', '', BPC, ['casa', 'Em casa, própria, alugada, cedida ou de parente'], ['rua', 'Na rua'], ['acolhido', 'Em abrigo, casa de repouso ou hospital'], ['preso_fechado', 'Está presa em regime fechado'], ['preso_aberto', 'Está presa em regime semiaberto ou aberto']);
sn('bpc_estrangeiro', 'A pessoa é estrangeira?', 'Estrangeiro com situação regular no Brasil também pode pedir o BPC.', BPC);
num('bpc_ogmo_anos', 'Há quantos anos a pessoa tem registro de trabalhador avulso no porto (OGMO)?', 'OGMO é o órgão que chama o trabalhador avulso para o serviço no porto. Se nunca teve, escreva 0.', v('idade', '>=', 60));
sn('bpc_ogmo_80', 'No porto, a pessoa foi a pelo menos 80% das chamadas e dos turnos?', 'Quem confirma é o OGMO, na certidão.', e(v('idade', '>=', 60), v('bpc_ogmo_anos', '>=', 15)));
op('bpc_representante', 'Quem vai fazer o pedido no lugar da pessoa?', 'Ter deficiência não obriga a ter curador.', e(v('idade', '>=', 18), ou(BPC, v('idade', '>=', 60))), ['nenhum', 'Ela mesma'], ['procurador', 'Procurador'], ['pais', 'Pai ou mãe'], ['curador', 'Curador nomeado pela Justiça'], ['tutor_guardiao', 'Tutor ou quem tem a guarda'], ['dirigente', 'Responsável pelo abrigo']);

S('campo', 'Trabalho no campo ou na pesca');
sn('rural_agora', 'A pessoa trabalha no campo ou na pesca hoje, ou parou há pouco tempo?', 'Pouco tempo é, em regra, até 12 meses.');
num('anos_rural', 'Quantos anos a pessoa trabalhou na roça ou na pesca com a família, sem patrão?', 'Vale sozinho ou com parentes, sem carteira. Conte também quando era jovem. Se nunca, escreva 0.');
num('anos_campo_total', 'Somando tudo, quantos anos a pessoa trabalhou no campo?', 'Junte a roça da família, a pesca, a diária e o emprego em fazenda. Se nunca, escreva 0.');
op('tipo_rural', 'Qual é, ou foi, o trabalho no campo?', 'Se teve mais de um, escolha o que durou mais e anote os outros.', RURAL, ['lavoura_familia', 'Roça ou criação, sozinho ou com a família'], ['pescador', 'Pesca artesanal, marisco ou caranguejo'], ['extrativista', 'Seringa, castanha, babaçu e outros da mata'], ['indigena', 'Indígena'], ['quilombola', 'Quilombola'], ['assentado', 'Assentado da reforma agrária'], ['empregado_rural', 'Empregado de fazenda ou granja, com carteira'], ['avulso_rural', 'Avulso rural, por sindicato'], ['boia_fria', 'Boia-fria ou diarista'], ['garimpeiro', 'Garimpeiro']);
sn('campo_na_idade', 'Quando fez 55 anos (mulher) ou 60 (homem), a pessoa ainda estava no campo?', 'Vale também se tinha parado havia pouco tempo.', e(RURAL, dif('rural_agora', true), v('idade', '>=', 55)));
num('tempo_rural_mais_urbano', 'Juntando campo e cidade, quantos anos de trabalho dá?', 'Some a roça, mesmo sem pagar INSS, e o tempo pago. Não conte duas vezes o mesmo período.', RURAL);
sn('urbano_intercalado', 'A pessoa saiu do campo para trabalhar mais de 120 dias em algum ano e depois voltou?', 'Cada volta ao campo precisa de um papel novo.', RURAL);
sn('rural_antes_1991', 'A pessoa trabalhou no campo antes de novembro de 1991?', 'Vale o trabalho com os pais, quando era jovem.', e(RURAL, v('idade', '>=', 40)));
op('posse_terra', 'De quem é a terra onde a pessoa trabalha ou trabalhou?', 'A resposta mostra qual papel da terra procurar.', RURAL, ['propria', 'Dela mesma'], ['familia', 'Do marido, da esposa, dos pais ou herança sem partilha'], ['outorgada', 'De outra pessoa: arrendada, parceria, meia ou emprestada'], ['posse', 'Posse ou contrato de gaveta, sem escritura'], ['assentamento', 'Lote do Incra ou do estado'], ['coletiva', 'Terra indígena, quilombo ou reserva'], ['nenhuma', 'Não usa terra: pesca, diária ou emprego']);
op('area_modulos', 'A terra da família, somando tudo, passa de 4 módulos fiscais?', 'O tamanho do módulo muda em cada cidade. Veja a quantidade no papel da terra chamado CCIR.', e(RURAL, dif('posse_terra', 'nenhuma'), nao(em('tipo_rural', 'pescador', 'extrativista', 'indigena', 'quilombola'))), ['ate4', 'Não, tem até 4 módulos'], ['mais4', 'Sim, passa de 4']);
op('empregados_roca', 'A família paga gente para ajudar na terra?', 'Conta por dia de cada ajudante: 2 pessoas por 60 dias dão 120 diárias.', RURAL, ['nao', 'Não, ou só troca dias com vizinho'], ['ate120', 'Sim, até 120 diárias por ano'], ['mais120', 'Sim, mais de 120 diárias por ano'], ['permanente', 'Tem empregado fixo']);
op('outra_renda', 'Além do campo, a pessoa tem outra renda?', 'Só a renda dela, não a da família.', RURAL, ['nao', 'Não'], ['ate120', 'Trabalho fora, até 120 dias por ano'], ['mais120', 'Trabalho fora, mais de 120 dias por ano'], ['beneficio_minimo', 'Pensão ou auxílio-acidente de até 1 salário mínimo'], ['beneficio_maior', 'Pensão ou auxílio-acidente acima de 1 salário mínimo'], ['empresa', 'Tem empresa, MEI ou sociedade']);
sn('doc_rural_recente', 'A pessoa tem algum papel do campo dos últimos 7 anos e meio?', 'Nota de venda, CAF, ITR, ficha do sindicato, cadastro no posto. Vale no nome dela ou da família.', RURAL);
sn('doc_rural_antigo', 'A pessoa tem algum papel do campo mais antigo, de 7 anos e meio a 15 anos atrás?', 'O INSS quer pelo menos uma prova em cada metade dos 15 anos.', RURAL);
op('doc_nome_de', 'Os papéis do campo estão no nome de quem?', 'Papel da família vale se o dono do papel também vivia do campo na época.', RURAL, ['proprio', 'Da própria pessoa'], ['conjuge', 'Do marido, da esposa ou companheiro(a)'], ['pais', 'Dos pais ou de filho solteiro'], ['dono_terra', 'Do dono da terra ou de vizinho'], ['nenhum', 'Não tem papel']);
op('uso_tempo_rural', 'Para que a pessoa quer usar o tempo da roça?', 'Isso define se vai precisar pagar alguma coisa.', RURAL, ['inss', 'Para se aposentar pelo INSS'], ['servidor', 'Para se aposentar no serviço público'], ['so_registrar', 'Só para deixar registrado no CNIS']);
sn('mat_rural_12m', 'Nos 12 meses antes do parto ou da perda, a mãe trabalhou na roça ou na pesca com a família?', 'Pode ter sido com paradas. Precisa aparecer em algum papel.', e(MAE, ou(sim('rural_agora'), eq('trabalho', 'rural_familia'), e(CATEGORIA, eq('mat_categoria_evento', 'rural_familia')))));

S('professor', 'Trabalho como professor');
num('anos_professor', 'Quantos anos a pessoa trabalhou como professor na escola básica?', 'Só ensino infantil, fundamental e médio. Vale sala de aula, direção, coordenação e apoio pedagógico. Faculdade não conta. Se nunca, escreva 0.');
num('anos_professor_reforma', 'Desses anos como professor, quantos já tinha em 13/11/2019?', 'Conte só o tempo na escola básica até essa data. Use vírgula: 22 anos e 6 meses = 22,5.', e(v('anos_professor', '>', 0), sim('antes_reforma')));

S('nociva', 'Trabalho que faz mal à saúde');
num('anos_especial', 'Quantos anos a pessoa trabalhou exposta a algo que faz mal à saúde?', 'Exemplos: barulho alto, calor, produto químico, sangue, esgoto, mina. Se nunca, escreva 0.');
num('anos_especial_ate_reforma', 'Desses anos exposta, quantos foram até 13/11/2019?', 'Conte só o tempo exposto até essa data.', NOCIVO);
op('agente_nocivo', 'A que a pessoa ficava exposta?', 'Escolha o principal. Se havia barulho medido junto, marque "Barulho".', NOCIVO, ['ruido', 'Barulho'], ['calor_vibracao', 'Calor ou vibração'], ['quimico', 'Químicos, combustíveis ou poeira'], ['biologico', 'Doentes, sangue, lixo ou esgoto'], ['eletricidade', 'Eletricidade'], ['vigilancia', 'Vigilância'], ['direcao', 'Dirigir ônibus ou caminhão'], ['outro', 'Outro ou mais de um']);
op('tipo_especial', 'Quantos anos esse tipo de trabalho exige?', 'Quase todos exigem 25 anos. Só amianto e mina embaixo da terra exigem menos.', NOCIVO, ['25', '25 anos: barulho, calor, químicos, doentes e a maioria'], ['20', '20 anos: amianto, ou mina longe da frente de trabalho'], ['15', '15 anos: mina, na frente de trabalho'], ['nao_sei', 'Não sei']);
op('tem_ppp', 'A pessoa tem o PPP das empresas onde ficou exposta?', 'PPP é o papel da empresa que conta os riscos do trabalho. Desde 2023 ele aparece no Meu INSS.', NOCIVO, ['todos', 'De todas'], ['parte', 'De algumas'], ['nenhum', 'De nenhuma']);
sn('epi_eficaz', 'O PPP diz que o equipamento de proteção (EPI) funcionava?', 'Procure "EPI eficaz" no quadro de riscos do PPP. Se ainda não tem o PPP, deixe sem resposta.', NOCIVO);
sn('empresa_fechada', 'Alguma dessas empresas fechou ou não quer dar o PPP?', '', NOCIVO);
sn('profissao_ate_1995', 'Até 28/04/1995, a pessoa trabalhou em profissão de risco, com registro na carteira?', 'Exemplos: enfermagem, motorista de ônibus ou caminhão, soldador, vigilante armado. A função precisa estar na lista da época.', NOCIVO);
sn('autonomo_especial', 'O tempo exposto foi por conta própria, depois de 28/04/1995 e sem cooperativa?', 'Exemplos: dentista, médico ou soldador autônomo.', NOCIVO);
sn('continua_nociva', 'A pessoa ainda trabalha exposta?', 'Depois de aprovada, a aposentadoria especial exige sair desse trabalho.', NOCIVO);

S('familiar', 'Familiar que morreu ou está preso');
sn('morte', 'A pessoa perdeu alguém da família?', 'Marido, esposa, companheiro(a), pai, mãe, filho, irmão ou ex que ajudava. Marque "Sim" mesmo sem saber se quem morreu pagava o INSS.');
sn('morte_presumida', 'Há familiar desaparecido, sem corpo e sem certidão de óbito?', 'A família também pode ter direito, com decisão da Justiça ou prova do acidente ou desastre.');
sn('preso', 'A pessoa tem um familiar preso agora?', 'Aqui é o familiar, não a própria pessoa.');
op('parentesco', 'O que a pessoa é de quem morreu ou está preso?', 'Exemplo: se quem morreu foi o marido, marque "Marido ou esposa". Se foi o pai, marque a opção de filho.', FAMILIAR, ['conjuge', 'Marido ou esposa, no papel'], ['companheiro', 'Companheiro(a), sem casar no papel'], ['filho_menor21', 'Filho(a), enteado(a) ou menor sob guarda, com menos de 21 anos'], ['filho_invalido', 'Filho(a) inválido(a) ou com deficiência'], ['pai_mae', 'Pai ou mãe'], ['irmao', 'Irmão ou irmã'], ['ex_com_pensao', 'Ex que recebia pensão ou ajuda'], ['outro', 'Outro']);
sn('feminicidio', 'A mãe ou responsável foi morta em crime de feminicídio?', 'Basta um papel da polícia, do Ministério Público ou da Justiça que fale em feminicídio. Pergunte com cuidado e em particular.', e(sim('morte'), v('idade', '<', 18)));
op('tipo_filho', 'Que tipo de filho a pessoa é de quem morreu ou está preso?', 'Enteado e menor sob tutela ou guarda precisam provar que dependiam dele.', e(FAMILIAR, FILHO), ['filho', 'Filho(a) de sangue ou adotivo(a)'], ['enteado', 'Enteado(a)'], ['tutelado', 'Menor sob tutela'], ['guarda', 'Menor sob guarda da Justiça']);
sn('dependencia_economica', 'A pessoa dependia do dinheiro de quem morreu ou está preso para viver?', 'Pode ser só uma parte das despesas, mas todo mês. Ajuda de vez em quando não basta.', e(FAMILIAR, ou(PAIS_IRMAO, e(FILHO, em('tipo_filho', 'enteado', 'tutelado', 'guarda')))));
sn('tem_classe1', 'Quem morreu ou está preso tem marido, esposa, companheiro(a), ou filho menor de 21 ou inválido?', 'Se tem, os pais e os irmãos ficam sem direito.', e(FAMILIAR, PAIS_IRMAO));
sn('tem_pais_dependentes', 'Quem morreu ou está preso tem pai ou mãe que dependia dele?', 'Se tem, os irmãos ficam sem direito.', e(FAMILIAR, eq('parentesco', 'irmao')));
sn('falecido_rural', 'Quem morreu ou está preso trabalhava na roça ou na pesca com a família?', 'Nesse caso se prova o trabalho no campo, e não o pagamento ao INSS.', FAMILIAR);

S('falecimento', 'Sobre quem morreu');
num('morte_meses', 'Há quantos meses foi a morte?', 'Menos de 1 mês: 0. Para receber desde a morte, o pedido precisa ser feito logo: em regra, até 90 dias.', MORTO);
sn('falecido_segurado', 'No dia da morte, quem morreu estava coberto pelo INSS?', 'Estava pagando, recebendo aposentadoria ou auxílio, na roça com a família, ou tinha parado há pouco tempo. Receber BPC não conta.', MORTO);
sn('falecido_direito_aposentar', 'Mesmo sem pagar, quem morreu já podia ter se aposentado antes, ou ficou inválido quando ainda era coberto?', 'Se sim, a família tem direito. Confira a idade, o tempo pago e os laudos.', e(MORTO, dif('falecido_segurado', true)));
sn('obito_acidente', 'A morte foi por acidente ou por doença do trabalho?', 'Vale trânsito, queda, violência e acidente no serviço.', e(MORTO, CASAL));
sn('uniao_2anos', 'O casamento ou a união durou 2 anos ou mais?', 'Conte tudo até a morte, somando o tempo que viveram juntos antes de casar.', e(MORTO, CASAL));
sn('falecido_18contrib', 'Quem morreu pagou o INSS por pelo menos 18 meses na vida?', 'Some tudo, mesmo com paradas. Meses na roça e recebendo auxílio-doença contam. Se já era aposentado, marque "Sim".', e(MORTO, CASAL, dif('obito_acidente', true)));
sn('separado_de_fato', 'O casal já estava separado no dia da morte, mesmo sem papel?', 'Marque "Sim" também se alguém declarou separação ao INSS, por exemplo para pedir o BPC.', e(MORTO, eq('parentesco', 'conjuge')));
sn('ajuda_apos_separacao', 'O(a) ex recebia pensão ou ajuda em dinheiro de quem morreu?', 'Depósito, aluguel, mercado ou plano de saúde pagos por ele também contam.', e(MORTO, eq('parentesco', 'ex_com_pensao')));
sn('prova_uniao_24m', 'Há papel que prove a união ou a ajuda, feito nos 2 anos antes da morte?', 'O INSS pede dois papéis, e pelo menos um desse período. Exemplos: conta no mesmo endereço, plano de saúde, imposto de renda.', e(MORTO, em('parentesco', 'companheiro', 'pai_mae', 'irmao')));
sn('prova_uniao_antiga', 'Há papel da união ainda mais antigo, de mais de 2 anos antes da morte?', 'Sem ele, a pensão do companheiro pode durar só 4 meses.', e(MORTO, eq('parentesco', 'companheiro')));
sn('emancipado', 'O filho ou irmão que pede é casado no papel, emancipado ou tem cargo público efetivo?', 'Emprego comum, MEI, faculdade e morar junto não tiram o direito.', e(MORTO, ou(eq('parentesco', 'filho_menor21'), e(eq('parentesco', 'irmao'), v('idade', '<', 21)))));
sn('invalidez_antes_21', 'A invalidez ou deficiência do filho começou antes dos 21 anos?', 'Vale a data de início que está nos laudos, não a data do laudo.', e(MORTO, eq('parentesco', 'filho_invalido')));
sn('condenado_morte', 'Quem pede foi condenado, sem poder mais recorrer, por matar ou tentar matar quem morreu?', 'Se foi, perde o direito. Menor de 16 anos é exceção. Pergunte em particular.', MORTO);
sn('mat_responsavel_legal', 'A Justiça deu à pessoa a responsabilidade pela criança depois da morte da mãe ou de quem adotou?', 'Vale para quem não era casado nem vivia junto com quem morreu.', e(sim('morte'), em('maternidade', 'parto', 'adocao'), nao(em('parentesco', 'conjuge', 'companheiro'))));
sn('mat_crianca_viva', 'O bebê está vivo e sob os cuidados da pessoa?', 'Serve para passar o salário-maternidade a quem ficou com o bebê.', e(sim('morte'), em('maternidade', 'parto', 'adocao')));
sn('beneficio_nao_recebido', 'Quem morreu tinha dinheiro do INSS que não chegou a receber?', 'Dias do último mês, 13º, atrasados ou revisão.', sim('morte'));
op('residuo_quem', 'Quem vai pedir esse dinheiro que ficou?', 'Muda o papel que o INSS pede.', e(sim('morte'), sim('beneficio_nao_recebido')), ['pensionista', 'Quem recebe ou vai receber a pensão'], ['herdeiro', 'Herdeiro que não recebe a pensão']);
sn('outro_recebendo_pensao', 'Já existe outra pessoa recebendo pensão por essa morte?', 'Se existe, o dinheiro que ficou vai para ela, e não para os herdeiros.', e(sim('morte'), sim('beneficio_nao_recebido'), eq('residuo_quem', 'herdeiro')));

S('prisao', 'Sobre quem está preso');
sn('preso_fechado', 'O familiar está em regime fechado?', 'Prisão preventiva ou temporária também conta. Semiaberto e aberto, não.', PRESO);
sn('preso_segurado', 'No dia da prisão, o preso estava coberto pelo INSS?', 'Estava pagando, na roça com a família, ou tinha parado há pouco tempo.', PRESO);
sn('preso_24contrib', 'No dia da prisão, o preso já tinha pago pelo menos 24 meses de INSS?', 'Para quem era da roça com a família, valem os meses trabalhados no campo.', PRESO);
num('preso_media', 'Nos 12 meses antes da prisão, qual era a média do salário do preso?', 'Em reais. Some os salários do CNIS e divida pelos meses com salário. Se não teve nenhum, escreva 0.', PRESO);
sn('preso_recebe', 'O preso recebe salário da empresa ou algum benefício do INSS?', 'Auxílio-doença, aposentadoria, pensão ou salário-maternidade.', PRESO);
sn('preso_faccao', 'A prisão é por crime de facção ou milícia (Lei 15.358/2026)?', 'Desde 25/03/2026 a lei proíbe o auxílio nesses casos. Veja o artigo do crime no mandado ou na decisão.', PRESO);

S('pedidos', 'Pedidos anteriores no INSS');
op('resultado_pedido', 'Como está o último pedido da pessoa no INSS?', 'Qualquer tipo de pedido. Veja no Meu INSS, em "Consultar pedidos".', null, ['sem_pedido', 'Nunca pediu nada'], ['em_analise', 'Ainda em análise'], ['negado_inss', 'O INSS negou'], ['concedido_errado', 'Foi aprovado, mas parece errado'], ['concedido_certo', 'Foi aprovado e está certo'], ['negado_junta', 'Recorreu, e a Junta de Recursos negou'], ['negado_camara', 'Recorreu de novo, e a Câmara negou']);
num('dias_decisao', 'Há quantos dias a pessoa soube dessa última decisão?', 'Conte todos os dias, com sábado, domingo e feriado. O prazo do recurso é de 30 dias.', em('resultado_pedido', 'negado_inss', 'concedido_errado', 'negado_junta'));
sn('materia_medica', 'A Junta de Recursos negou só por motivo médico?', 'Exemplos: disse que não há incapacidade, sequela ou deficiência. Nesse caso não cabe o segundo recurso.', eq('resultado_pedido', 'negado_junta'));
num('anos_concessao', 'Há quantos anos caiu o primeiro pagamento do benefício que a pessoa quer revisar?', 'Vale para qualquer benefício: pensão, auxílio, BPC ou aposentadoria. O limite para revisar o valor é de 10 anos.', ou(em('recebe', 'inss', 'bpc'), eq('resultado_pedido', 'concedido_errado')));
op('quem_recebe', 'A pessoa precisa que outra receba o benefício no lugar dela?', '', null, ['nao', 'Não'], ['viagem', 'Sim, está viajando'], ['contagiosa', 'Sim, tem doença que passa para os outros'], ['locomocao', 'Sim, não consegue sair de casa'], ['representante', 'Sim, tem tutor, curador ou guardião']);
op('desconto_associacao', 'Tiraram do benefício dinheiro de associação ou sindicato sem autorização?', 'Veja no extrato de pagamento, no Meu INSS.', null, ['nao', 'Não'], ['contestou', 'Sim, e a pessoa reclamou até 20/06/2026'], ['nao_contestou', 'Sim, e não reclamou']);

S('cnis', 'Acertos no CNIS');
sn('erro_cnis', 'Falta alguma coisa ou aparece algum erro no CNIS?', 'Vale tudo: emprego, salário, carnê ou dados pessoais. Baixe o extrato completo no Meu INSS e procure falhas e siglas como PEXT, PVIN-IRREG e PREC-MENOR-MIN.');
sn('abaixo_minimo', 'O CNIS mostra algum mês, de novembro de 2019 para cá, com valor abaixo do mínimo que ainda falta acertar?', 'Procure a sigla PSC-MEN-SM-EC103 no extrato. Dá para pagar a diferença ou juntar meses.');
sn('trabalhou_sem_pagar', 'A pessoa trabalhou por conta própria ou na roça sem pagar o INSS e quer pagar agora?', 'É preciso provar o trabalho daquela época.');
sn('regime_proprio', 'A pessoa quer levar o tempo do INSS para um cargo público?', 'Só para servidor efetivo com previdência própria, da prefeitura, do estado ou da União.');

// ---------- atalhos: só o que a característica afirma ----------
const atalhos = [
  ['Mulher', { sexo: 'F' }], ['Homem', { sexo: 'M' }],
  ['Está grávida', { maternidade: 'gestante' }], ['Teve bebê há pouco', { maternidade: 'parto' }], ['Adotou uma criança', { maternidade: 'adocao' }], ['Sofreu aborto', { maternidade: 'aborto' }], ['Bebê nasceu sem vida', { maternidade: 'natimorto' }],
  ['Tem carteira assinada', { trabalho: 'clt' }], ['É doméstica com registro', { trabalho: 'domestico' }], ['É MEI', { trabalho: 'mei' }], ['Trabalha por conta própria', { trabalho: 'autonomo' }], ['Paga o INSS sem trabalhar', { trabalho: 'facultativo' }], ['Trabalha na roça com a família', { trabalho: 'rural_familia', rural_agora: true }], ['Está desempregado(a)', { trabalho: 'desempregado' }], ['Nunca trabalhou', { trabalho: 'nunca' }],
  ['Sem poder trabalhar por um tempo', { incapacidade: 'temporaria' }], ['Sem poder trabalhar de vez', { incapacidade: 'permanente' }], ['Sofreu acidente', { acidente: true }], ['Ficou com sequela de acidente', { acidente: true, sequela: true }], ['Tem deficiência de longo prazo', { impedimento_2anos: true }], ['Criança com autismo', { impedimento_2anos: true, deficiencia: 'nao_sei' }],
  ['Recebe auxílio-doença', { recebe: 'inss', beneficio_atual: 'aux_incapacidade' }], ['É aposentado(a) por invalidez', { recebe: 'inss', beneficio_atual: 'apos_incapacidade' }], ['Recebe BPC/LOAS', { recebe: 'bpc', bpc_situacao: 'ativo' }], ['BPC foi cortado', { bpc_situacao: 'cessado' }], ['CadÚnico em dia', { cadunico: true }],
  ['Perdeu marido ou esposa', { morte: true, parentesco: 'conjuge' }], ['Perdeu companheiro(a)', { morte: true, parentesco: 'companheiro' }], ['Menor de 21 que perdeu pai ou mãe', { morte: true, parentesco: 'filho_menor21' }], ['Familiar preso', { preso: true }],
  ['Pedido foi negado', { resultado_pedido: 'negado_inss' }], ['Tem erro no CNIS', { erro_cnis: true }], ['Já pagava o INSS antes de 11/2019', { antes_reforma: true }],
].map(([nome, r]) => ({ nome, r }));

// ---------- formulários ----------
const F = {
  'aposentadoria-programada-idade': ['Aposentadoria por idade: começou depois da reforma', 'Mulher com 62 anos ou homem com 65 que só começou a pagar o INSS depois de 13/11/2019.'],
  'aposentadoria-idade-transicao': ['Aposentadoria por idade: já pagava antes da reforma', 'Mulher com 62 anos ou homem com 65 que já pagava o INSS até 13/11/2019 e tem 15 anos pagos. É a mais comum.'],
  'transicao-pontos': ['Aposentadoria por pontos', 'Mulher com 30 anos pagos ou homem com 35, que soma a idade com o tempo e já pagava antes da reforma.'],
  'transicao-idade-progressiva': ['Aposentadoria por tempo com idade que sobe', 'Mulher com 30 anos pagos ou homem com 35, perto dos 60 ou 65 anos, que já pagava antes da reforma.'],
  'transicao-pedagio-50': ['Aposentadoria com pedágio de 50%', 'Quem estava a menos de 2 anos de se aposentar em 13/11/2019.'],
  'transicao-pedagio-100': ['Aposentadoria com pedágio de 100%', 'Mulher com 57 anos ou homem com 60 que já trabalhou o dobro do que faltava em 13/11/2019.'],
  'professor-permanente': ['Professor: começou depois da reforma', 'Professora com 57 anos ou professor com 60, com 25 anos na escola básica, que entrou no INSS depois de 13/11/2019.'],
  'professor-pontos': ['Professor: por pontos', 'Professora com 25 anos de escola básica ou professor com 30, que soma a idade com o tempo.'],
  'professor-idade-progressiva': ['Professor: idade que sobe', 'Professora com 25 anos de escola básica ou professor com 30, perto dos 55 ou 60 anos de idade.'],
  'professor-pedagio-100': ['Professor: pedágio de 100%', 'Professora com 52 anos ou professor com 55 que já deu aula o dobro do que faltava em 13/11/2019.'],
  'direito-adquirido-idade': ['Direito antigo: aposentadoria por idade', 'Mulher que já tinha 60 anos ou homem que já tinha 65 em 13/11/2019, com 15 anos pagos.'],
  'direito-adquirido-tempo': ['Direito antigo: aposentadoria por tempo', 'Mulher que já tinha 30 anos pagos ou homem que já tinha 35 em 13/11/2019.'],
  'direito-adquirido-professor': ['Direito antigo: professor', 'Professora que já tinha 25 anos de escola básica ou professor que já tinha 30 em 13/11/2019.'],
  'revisao-aposentadoria-inss': ['Revisão de aposentadoria', 'Quem já é aposentado e achou erro no valor ou no tempo contado.'],
  'bpc-idoso': ['BPC do idoso', 'Pessoa com 65 anos ou mais, em casa de baixa renda, que não recebe aposentadoria nem pensão.'],
  'bpc-deficiencia-adulto': ['BPC da pessoa com deficiência, adulto', 'Pessoa de 18 anos ou mais com deficiência ou doença de longo prazo, em casa de baixa renda.'],
  'bpc-crianca-adolescente': ['BPC da criança ou adolescente', 'Menor de 18 anos com deficiência ou autismo, em casa de baixa renda.'],
  'auxilio-inclusao': ['Auxílio-inclusão', 'Pessoa com deficiência que recebe ou recebeu BPC e começou a trabalhar.'],
  'bpc-portuario-avulso': ['Benefício do trabalhador avulso do porto', 'Avulso do porto com 60 anos ou mais que não consegue se aposentar.'],
  'bpc-reativacao-defesa': ['BPC com aviso, bloqueado ou cortado', 'Quem recebeu aviso do INSS ou parou de receber o BPC. Atenda logo: o prazo costuma ser de 30 dias.'],
  'acerto-cnis': ['Acerto do CNIS', 'Falta emprego, salário ou contribuição no extrato do INSS, ou aparece algum erro.'],
  'complementacao-contribuicao': ['Acerto de mês abaixo do mínimo', 'Quem tem mês pago abaixo do salário mínimo de novembro de 2019 para cá.'],
  'indenizacao-atraso': ['Pagamento de INSS em atraso', 'Quem trabalhou por conta própria ou na roça sem pagar e quer que o tempo conte.'],
  'ctc': ['Certidão de tempo para servidor (CTC)', 'Quem quer levar o tempo do INSS para um cargo público.'],
  'revisao-administrativa': ['Revisão de qualquer benefício', 'Quem já teve um benefício aprovado, mas com valor ou dados errados.'],
  'recurso-ordinario': ['Primeiro recurso contra o INSS', 'O INSS negou, cortou ou calculou errado. O prazo é de 30 dias.'],
  'recurso-especial': ['Segundo recurso', 'A Junta de Recursos também negou, e o motivo não é só médico. O prazo é de 30 dias.'],
  'copia-processo': ['Cópia de processo do INSS', 'Antes de recorrer, revisar ou pedir de novo, para ver tudo o que está no processo.'],
  'procurador-representante': ['Outra pessoa para receber o benefício', 'Quem não pode receber sozinho e precisa cadastrar procurador, tutor ou curador.'],
  'desconto-associativo': ['Desconto de associação sem autorização', 'Quem viu desconto de associação ou sindicato no benefício e não autorizou.'],
  'pensao-morte-conjuge': ['Pensão: marido ou esposa', 'Quem era casado no papel com a pessoa que morreu.'],
  'pensao-morte-companheiro': ['Pensão: companheiro(a)', 'Quem vivia junto, sem casar no papel, com a pessoa que morreu.'],
  'pensao-morte-filho-menor-21': ['Pensão: filho menor de 21', 'Filho, enteado ou menor sob tutela ou guarda, com menos de 21 anos.'],
  'pensao-morte-filho-invalido': ['Pensão: filho inválido ou com deficiência', 'Filho de qualquer idade que é inválido ou tem deficiência.'],
  'pensao-morte-pais': ['Pensão: pai ou mãe', 'Pai ou mãe que dependia do filho que morreu.'],
  'pensao-morte-irmao': ['Pensão: irmão ou irmã', 'Irmão menor de 21, inválido ou com deficiência que dependia de quem morreu.'],
  'pensao-morte-ex-conjuge': ['Pensão: ex-marido, ex-esposa ou ex-companheiro(a)', 'Quem estava separado, mas recebia pensão ou ajuda de quem morreu.'],
  'pensao-especial-feminicidio': ['Pensão para filho de vítima de feminicídio', 'Menor de 18 anos, em casa de baixa renda, que perdeu a mãe ou responsável por feminicídio.'],
  'auxilio-reclusao': ['Auxílio-reclusão', 'Família de baixa renda de quem está preso em regime fechado e pagava o INSS.'],
  'residuo-valores-nao-recebidos': ['Dinheiro que o falecido não recebeu', 'Família de quem morreu com valor do INSS para receber.'],
  'especial-regra-permanente': ['Aposentadoria especial: regra atual', 'Quem trabalhou 15, 20 ou 25 anos exposto a algo que faz mal à saúde.'],
  'especial-pontos': ['Aposentadoria especial: por pontos', 'Quem trabalhou exposto, já pagava antes da reforma e soma a idade com o tempo.'],
  'especial-direito-adquirido': ['Aposentadoria especial: direito antigo', 'Quem já tinha 15, 20 ou 25 anos de exposição em 13/11/2019.'],
  'conversao-especial-comum': ['Tempo especial que vale mais', 'Quem trabalhou exposto até 13/11/2019 e quer aumentar o tempo para outra aposentadoria.'],
  'pcd-idade': ['Aposentadoria PcD por idade', 'Mulher com 55 anos ou homem com 60, com 15 anos pagos já tendo deficiência.'],
  'pcd-tempo-grave': ['Aposentadoria PcD por tempo: grau grave', 'Deficiência grave, com 20 anos pagos (mulher) ou 25 (homem).'],
  'pcd-tempo-moderada': ['Aposentadoria PcD por tempo: grau moderado', 'Deficiência moderada, com 24 anos pagos (mulher) ou 29 (homem).'],
  'pcd-tempo-leve': ['Aposentadoria PcD por tempo: grau leve', 'Deficiência leve, com 28 anos pagos (mulher) ou 33 (homem).'],
  'auxilio-incapacidade-temporaria': ['Auxílio-doença comum', 'Quem vai ficar mais de 15 dias sem trabalhar por doença ou acidente fora do trabalho.'],
  'auxilio-incapacidade-temporaria-acidentario': ['Auxílio-doença por acidente ou doença do trabalho', 'Quem vai ficar mais de 15 dias parado por acidente no serviço, no caminho ou doença do trabalho.'],
  'prorrogacao-auxilio-incapacidade': ['Mais tempo de auxílio-doença', 'Quem recebe auxílio-doença, está perto do fim e ainda não pode voltar. Só nos últimos 15 dias.'],
  'reanalise-recurso-incapacidade': ['Auxílio-doença negado ou encerrado', 'Quem teve o auxílio negado ou cortado e continua sem poder trabalhar.'],
  'aposentadoria-incapacidade-permanente': ['Aposentadoria por invalidez comum', 'Quem não pode mais trabalhar em nada, por causa sem ligação com o trabalho.'],
  'aposentadoria-incapacidade-permanente-acidentaria': ['Aposentadoria por invalidez por causa do trabalho', 'Quem não pode mais trabalhar em nada, por acidente ou doença do trabalho.'],
  'acrescimo-25': ['Mais 25% na aposentadoria por invalidez', 'Aposentado por invalidez que precisa de ajuda de alguém todos os dias.'],
  'auxilio-acidente-comum': ['Auxílio-acidente: fora do trabalho', 'Quem ficou com sequela de acidente de trânsito, queda, esporte ou em casa.'],
  'auxilio-acidente-trabalho': ['Auxílio-acidente: do trabalho', 'Quem ficou com sequela de acidente ou doença do trabalho.'],
  'reabilitacao-profissional': ['Reabilitação para outro trabalho', 'Quem não pode voltar ao trabalho antigo, mas pode aprender outro.'],
  'salario-maternidade-empregada-empresa': ['Salário-maternidade: a empresa paga', 'Mãe com carteira assinada em empresa comum.'],
  'salario-maternidade-empregada-inss': ['Salário-maternidade: empregada paga pelo INSS', 'Mãe com carteira cujo patrão é MEI, com contrato intermitente ou meio período abaixo do mínimo.'],
  'salario-maternidade-domestica-avulsa': ['Salário-maternidade: doméstica ou avulsa', 'Mãe que é doméstica com registro ou trabalhadora avulsa.'],
  'salario-maternidade-mei': ['Salário-maternidade: MEI', 'Mãe que é MEI e paga o DAS.'],
  'salario-maternidade-autonoma': ['Salário-maternidade: autônoma', 'Mãe que trabalha por conta própria e paga o INSS.'],
  'salario-maternidade-facultativa': ['Salário-maternidade: paga sem trabalhar', 'Mãe dona de casa, estudante ou sem renda que paga o INSS.'],
  'salario-maternidade-rural': ['Salário-maternidade: roça ou pesca', 'Mãe que trabalha na roça, na pesca ou na mata com a família. Não precisa ter pago o INSS.'],
  'salario-maternidade-desempregada': ['Salário-maternidade: desempregada', 'Mãe que estava sem trabalho no parto, mas tinha parado de pagar há pouco tempo.'],
  'salario-maternidade-adocao': ['Salário-maternidade: adoção', 'Homem ou mulher que adotou, ou tem guarda para adotar, criança com menos de 12 anos.'],
  'salario-maternidade-sobrevivente': ['Salário-maternidade: a mãe morreu', 'Quem ficou com o bebê depois da morte da mãe ou de quem adotou.'],
  'salario-maternidade-prorrogacao': ['Mais tempo de salário-maternidade', 'Mãe ou bebê que ficou muito tempo no hospital, ou criança com deficiência por Zika.'],
  'salario-paternidade': ['Salário-paternidade', 'Pai ou quem adotou, com nascimento ou adoção de 01/01/2027 em diante.'],
  'salario-familia': ['Salário-família', 'Quem tem carteira, ganha pouco e tem filho de até 14 anos ou inválido.'],
  'rural-idade-segurado-especial': ['Aposentadoria rural: roça ou pesca em família', 'Mulher com 55 anos ou homem com 60 que viveu 15 anos da roça, da pesca ou da mata.'],
  'rural-idade-empregado-avulso': ['Aposentadoria rural: empregado de fazenda', 'Mulher com 55 anos ou homem com 60 que trabalhou no campo com patrão ou por sindicato.'],
  'rural-idade-boia-fria-contribuinte-individual': ['Aposentadoria rural: boia-fria ou diarista', 'Mulher com 55 anos ou homem com 60 que trabalhou por dia em terra dos outros.'],
  'hibrida-regra-transicao': ['Aposentadoria roça mais cidade: já trabalhava antes da reforma', 'Mulher com 62 anos ou homem com 65 que junta tempo de campo e de cidade, e já trabalhava até 13/11/2019.'],
  'hibrida-regra-permanente': ['Aposentadoria roça mais cidade: começou depois da reforma', 'Mulher com 62 anos ou homem com 65 que junta campo e cidade, e só começou depois de 13/11/2019.'],
  'averbacao-tempo-rural': ['Registro do tempo de roça', 'Quem trabalhou na roça e quer que esse tempo apareça no CNIS.'],
};
const P = new Map(perguntas.map((x, i) => [x.id, { ...x, i }])), PS = secoes.map(s => s.id), deps = id => [...M.variaveis(P.get(id).mostrar)].filter(k => k !== 'pontos');
function perguntasDe(b) {
  const peso = new Map(), por = (k, n) => { for (const x of k === 'pontos' ? ['idade', 'tempo_contribuicao'] : [k]) { if (!P.has(x)) throw new Error(`Sem pergunta para ${x} (${b.id})`); if (!((peso.get(x) ?? 9) <= n)) { peso.set(x, n); deps(x).forEach(d => por(d, n)); } } };
  b.requisitos.forEach(r => M.variaveis(r.regra).forEach(k => por(k, r.peso === 'eliminatorio' ? 0 : 1))); b.documentos.forEach(d => M.variaveis(d.quando).forEach(k => por(k, 2)));
  const ord = [...peso.keys()].sort((a, c) => PS.indexOf(P.get(a).secao) - PS.indexOf(P.get(c).secao) || peso.get(a) - peso.get(c) || P.get(a).i - P.get(c).i), out = [];
  // a pergunta que abre vem antes da que depende dela, dentro da seção
  const entra = id => { if (out.includes(id)) return; deps(id).filter(d => P.get(d).secao === P.get(id).secao).sort((a, c) => P.get(a).i - P.get(c).i).forEach(entra); out.push(id); }; ord.forEach(entra); return out;
}
const formularios = [{ id: 'completo', nome: 'Formulário completo', para: 'Quando ainda não se sabe qual benefício serve. Tem todas as perguntas; as que não combinam com a pessoa somem conforme as respostas.', beneficios: bens.map(b => b.id), perguntas: perguntas.map(x => x.id) },
  ...bens.map(b => { if (!F[b.id]) throw new Error('Falta nome para ' + b.id); return { id: b.id, nome: F[b.id][0], para: F[b.id][1], beneficios: [b.id], perguntas: perguntasDe(b) }; })];
const usadas = new Set(bens.flatMap(b => [...b.requisitos.map(r => r.regra), ...b.documentos.map(d => d.quando)].flatMap(g => [...M.variaveis(g)]))); perguntas.forEach(x => usadas.has(x.id) || console.log('aviso: nenhuma regra usa', x.id));
fs.writeFileSync(p.join(__dirname, 'formularios.json'), JSON.stringify({ secoes, perguntas, atalhos, formularios }, null, 1) + '\n'); console.log(`${secoes.length} seções, ${perguntas.length} perguntas, ${atalhos.length} atalhos, ${formularios.length} formulários`);
