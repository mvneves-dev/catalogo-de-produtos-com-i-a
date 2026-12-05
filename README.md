# Catálogo de Produtos

> **Aplicação online:** [https://mvneves-dev.github.io/catalogo-de-produtos-com-i-a/](https://mvneves-dev.github.io/catalogo-de-produtos-com-i-a/)

Painel local para organizar catálogo, estoque por variação e pedidos de uma loja, com busca determinística e simulação opcional de respostas por IA.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

## O problema e a solução

Pequenas lojas frequentemente mantêm catálogo, variações de tamanho/cor, disponibilidade e pedidos em lugares diferentes. Isso dificulta responder perguntas sobre estoque, separar itens reservados e acompanhar o que ainda depende de pagamento ou entrega.

Este painel reúne essas rotinas em uma interface responsiva: o catálogo e o estoque por variação alimentam a vitrine, enquanto pedidos percorrem estados explícitos e aplicam operações de reserva, baixa ou devolução de estoque. A busca local tolera acentos e erros comuns. A equipe ainda revisa e envia mensagens manualmente; não há integração de WhatsApp, Shopify ou sincronização remota. Uma API de chat compatível com OpenAI pode ser configurada para testar conexão e simular uma resposta, sem executar ações no sistema.

## Arquitetura e decisões técnicas

- **Local-first:** `src/nucleo.ts` persiste coleções e arquivos no `localStorage`. Os hooks de `src/lib/useColecao.ts` reagem a alterações de outras abas via `StorageEvent`; os dados não são enviados a um servidor da aplicação.
- **Domínio separado da interface:** `src/lib/` reúne busca, pedidos, estoque, criação retomável de pedidos, roteiro e utilitários. `src/telas/` compõe os fluxos de uso e `src/components/` fornece elementos compartilhados.
- **Pedidos e estoque consistentes:** `src/lib/estoque.ts` aplica operações identificadas para evitar duplicar movimentos. `src/lib/pedidos.ts` centraliza as transições de status e ajustes de estoque. `src/lib/criarPedido.ts` mantém a criação retomável para reduzir duplicações quando uma operação é interrompida.
- **Modelagem explícita:** `src/lib/tipos.ts` define entidades, relacionamentos e estados válidos para produtos, variações, clientes, conversas e pedidos.
- **Integração de IA opcional e agnóstica:** `src/nucleo.ts` usa `fetch` no formato `/v1/chat/completions`; URL Base, modelo e chave podem apontar para OpenAI, Groq, OpenRouter ou um servidor local compatível. A integração só é chamada por ações manuais de teste/simulação.
- **Limite de segurança funcional:** o roteiro é um retrato estático do catálogo. A IA não recebe ferramentas para criar pedidos nem alterar estoque. Links `wa.me` apenas abrem uma conversa para revisão e envio humano.

### Diagrama de arquitetura

```mermaid
flowchart LR
  UI["Interface React<br/>src/telas/ e src/components/"]
  Dom["Regras de domínio<br/>src/lib/"]
  Store[("localStorage<br/>coleções e arquivos")]
  Sync["StorageEvent<br/>sincronização entre abas"]
  Api["API de chat compatível<br/>/v1/chat/completions"]
  WA["WhatsApp<br/>link wa.me aberto pelo usuário"]

  UI --> Dom
  Dom <--> Store
  Store --> Sync --> Dom
  UI -->|"simulação manual"| Api
  UI -->|"mensagem pré-preenchida"| WA
```

## Funcionalidades e fluxos principais

| Módulo | O que entrega |
|---|---|
| Resumo | Indicadores e pendências de cadastro/estoque; acesso à vitrine e às configurações do roteiro. |
| Produtos e categorias | Cadastro de produto, apelidos, preço, promoções, combinações, variações e status ativo. |
| Estoque | Quantidade física, quantidade reservada e disponibilidade calculada por variação. |
| Pedidos | Criação e acompanhamento de pedidos, formas de entrega/pagamento, transições de status e ajustes associados ao estoque. |
| Vitrine | Prévia local do catálogo, filtros e links de WhatsApp com mensagem preparada; não é uma página pública hospedada. |
| Conversas | Registros e mensagens locais para acompanhamento manual, carrinhos e links para responder externamente. Não recebe mensagens do WhatsApp. |
| Sem resposta | Registro manual de perguntas e criação de respostas reutilizáveis da loja. |
| Entrega e respostas | Cadastro de taxas/prazos e informações que entram no roteiro estático. |
| Integrações / API | Configuração de chave, URL Base e modelo; teste explícito do endpoint OpenAI-compatible. |
| Busca e simulação | Busca local determinística e, opcionalmente, simulação de uma resposta usando o roteiro atual e a API escolhida. |

## Stack tecnológica

| Tecnologia | Versão / papel | Justificativa |
|---|---|---|
| React | 18.3.1 | Componentes e estado das telas. |
| TypeScript | 5.6.3 | Tipagem das entidades e estados de domínio. |
| Vite | 5.4.19 | Servidor de desenvolvimento e build estático. |
| Tailwind CSS | CDN | Classes utilitárias carregadas pelo `index.html`; não é dependência npm deste projeto. |
| lucide-react | 0.462.0 | Ícones da interface. |
| date-fns | 3.6.0 | Operações e formatação de datas. |
| Recharts | 2.15.4 | Gráficos usados no resumo. |
| localStorage / StorageEvent | API do navegador | Persistência local e atualização entre abas. |
| Fetch API | API do navegador | Chamadas opcionais a provedores de chat compatíveis. |

## Estrutura do projeto

```text
src/
├── App.tsx
├── main.tsx
├── nucleo.ts                 # persistência local e adaptador HTTP de chat
├── vite-env.d.ts
├── components/
│   ├── Crud.tsx
│   ├── Navegacao.tsx
│   ├── ProntidaoCatalogo.tsx
│   └── Ui.tsx
├── lib/
│   ├── busca.ts
│   ├── criarPedido.ts
│   ├── dados.ts
│   ├── estoque.ts
│   ├── exemplos.ts
│   ├── pedidos.ts
│   ├── roteiro.ts
│   ├── tipos.ts
│   ├── useColecao.ts
│   └── util.ts
└── telas/
    ├── Ajuda.tsx
    ├── BuscaTeste.tsx
    ├── Cadastros.tsx
    ├── Config.tsx
    ├── Conversas.tsx
    ├── Integracoes.tsx
    ├── Mais.tsx
    ├── NovoPedido.tsx
    ├── PedidoDetalhe.tsx
    ├── Pedidos.tsx
    ├── ProdutoForm.tsx
    ├── Produtos.tsx
    ├── Resumo.tsx
    ├── SemResposta.tsx
    └── Vitrine.tsx
```

## Como executar localmente

Requer Node.js compatível com Vite 5 e npm.

```bash
git clone <URL_DO_REPOSITORIO>
cd catalogo-de-produtos-com-i-a
npm install
```

Para testar um provedor de IA, configure-o pela tela **Integrações / API** (menu lateral ou **Mais** no celular). Opcionalmente, crie `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

Exemplo de configuração Groq (a disponibilidade e os limites dependem da conta e do provedor):

```dotenv
VITE_OPENAI_API_KEY=sua_chave
VITE_OPENAI_BASE_URL=https://api.groq.com/openai/v1
VITE_OPENAI_MODEL=llama-3.3-70b-versatile
```

Exemplo de servidor local Ollama com API compatível:

```dotenv
VITE_OPENAI_API_KEY=
VITE_OPENAI_BASE_URL=http://localhost:11434/v1
VITE_OPENAI_MODEL=llama3.2
```

Variáveis `VITE_*` são incluídas no código entregue ao navegador: use-as somente em desenvolvimento local, nunca como segredo em produção. Uma configuração salva na interface prevalece sobre as variáveis de ambiente.

```bash
npm run dev
npm run build
npx tsc --noEmit
```

Os registros e chaves configurados são armazenados no navegador usado para abrir a aplicação. A folha de estilos utilitária vem de CDN, conforme `index.html`.

## Evolução e escalabilidade

1. **Testes de domínio:** introduzir Vitest para cobrir transições de status, reserva/devolução idempotente e criação retomável de pedidos.
2. **Persistência substituível:** formalizar uma interface de repositório, adicionar migração/exportação e avaliar IndexedDB ou um backend PostgreSQL/Supabase com autenticação e autorização.
3. **Integrações seguras:** se necessário, implementar WhatsApp/Shopify atrás de um serviço backend, com webhooks validados, credenciais fora do navegador e sincronização idempotente.
4. **Entrega contínua:** adicionar lint, testes e build em CI, além de deploy com ambientes separados e gestão segura de segredos.
