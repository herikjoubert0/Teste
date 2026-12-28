# Gestor de Benefícios

Sistema de gestão para pedidos administrativos no INSS: contatos, casos em kanban, tarefas com pontos, agenda, prazos, modelos próprios, financeiro e relatórios. Não há fase judicial nem modelos prontos.

## Usar

- **Publicado no Claude:** os dados ficam no banco da página e sincronizam entre aparelhos.
- **No computador:** abra `index.html` no navegador. Os dados ficam só naquele navegador; baixe backups em Configurações.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `js/padroes.js` | Fases, etapas, pedidos, tarefas, fluxos e prazos sugeridos |
| `js/dados.js` | Armazenamento (nuvem ou navegador) e regras de negócio |
| `js/documentos.js` | Campos automáticos, importação e geração de Word |
| `js/telas.js`, `js/formularios.js`, `js/app.js` | Telas, painel lateral e ações |
| `js/beneficios.js` | Quem se encaixa, Blocos e Especialistas |
| `js/motor.js` | Regras, nota de encaixe e barra de chance |
| `js/repertorio.js` | Gerado a partir de `conhecimento/`. Não editar |
| `conhecimento/` | Repertório por área (`.json`), relatórios completos (`relatorios/`), formulários e valores por ano (`parametros.json`) |
| `vendor/` | DOMPurify, Mammoth e JSZip |

Testes: `node testes/motor.js`, `node testes/perfis.js` e `node testes/teste.js` (este requer Playwright).

## Atualizar o repertório

1. Edite `conhecimento/<area>.json` ou `conhecimento/parametros.json` (salário mínimo, teto e regras de transição mudam todo ano).
2. Rode `node conhecimento/validar.js` e `node conhecimento/validar-formularios.js`.
3. Rode `node conhecimento/gerar.js`.

Os especialistas também existem como agentes do Claude Code em `.claude/agents/inss-*.md`.

## Nota e barra

- **Nota (0 a 10):** compara as respostas com os requisitos. Requisito eliminatório não cumprido derruba a nota para no máximo 2.
- **Barra (%):** mede os documentos reunidos e a força de cada variação. Só obrigatórios fica perto de 63%; com tudo, 95%. É uma estimativa, não uma estatística do INSS.

## Limites

- Não consulta o Meu INSS: as movimentações são registradas à mão.
- Os prazos de 30 dias são sugestões em dias corridos. Confira na carta ou no despacho.
- Não guarda arquivos, só links. Não anote senhas do gov.br.
