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
| `vendor/` | DOMPurify, Mammoth e JSZip |

Teste (requer Playwright): `node testes/teste.js`

## Limites

- Não consulta o Meu INSS: as movimentações são registradas à mão.
- Os prazos de 30 dias são sugestões em dias corridos. Confira na carta ou no despacho.
- Não guarda arquivos, só links. Não anote senhas do gov.br.
