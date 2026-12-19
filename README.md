# gcc188-front

SPA em **React 19 + TypeScript + Mantine 9** do Sistema de Gestão da Cooperativa, implementada contra o contrato OpenAPI do backend. Consome o pacote npm `@gcc188-cooperativa/api-contract` e usa a mesma origem do backend (`/api`).

## Stack

- **UI:** React 19.2, Vite 7, Mantine 9 (incluindo `@mantine/form`), React Router 7 e `dayjs`.
- **Dados:** `@tanstack/react-query`, `openapi-fetch` e tipos gerados com `openapi-typescript` em `src/shared/api/schema.d.ts`.
- **Qualidade:** Vitest, Testing Library, MSW, `vitest-axe`, ESLint (hooks e acessibilidade), Prettier, commitlint e lefthook.

**Dívida postergada (B4):** Orval, Zod e React Hook Form não fazem parte da stack atual; os formulários usam Mantine Form. O `schema.d.ts` é gerado do pacote npm do contrato com `npm run generate:api`.

## Início rápido

Requisitos: Node.js 22+ e npm. O pacote do contrato está no GitHub Packages e exige token mesmo sendo público; o `.npmrc` lê `NODE_AUTH_TOKEN`:

```bash
export NODE_AUTH_TOKEN=$(gh auth token)
npm ci
npm run dev        # Vite em http://localhost:5173 com proxy de /api para localhost:8080
# ou, sem backend:
npm run dev:mock   # API simulada por MSW
```

No modo mock, use qualquer um dos logins `adm@`, `fin@`, `mot@`, `cli@` ou `novo@coop.example`, com a senha `senha-correta-123`. Os dados e cenários simulados ficam em `src/mocks/` (contrato pendente, rascunho, pagamento em atraso, erros 409/422) e são compartilhados com os testes.

## Comandos

| Comando                                       | O que faz                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| `npm run dev`                                 | Vite com proxy de `/api` para `localhost:8080` (mesma origem, D28)       |
| `npm run dev:mock`                            | API simulada por MSW, sem backend                                        |
| `npm run generate:api`                        | Regenera `src/shared/api/schema.d.ts` a partir do pacote npm do contrato |
| `npm test`                                    | Vitest + Testing Library + MSW + vitest-axe, com cobertura               |
| `npm run lint` / `format:check` / `typecheck` | Verificações do CI                                                       |
| `npm run build`                               | `tsc --noEmit` seguido de `vite build`                                   |

## Estrutura

```text
src/
├── app/                 # bootstrap, provedores, tema e layout
├── features/            # auth, usuários, cooperados, clientes, contratos, pagamentos, despesas, painel, relatórios
├── shared/              # api (client, schema, opções), permissions e componentes de UI
├── mocks/               # handlers e banco simulado do MSW
└── test/                # setup e utilitários de teste
public/fonts/            # fontes versionadas (origens e hashes em FONTES.md)
.github/                 # workflows, dependabot, CODEOWNERS e template de PR
```

Os testes ficam ao lado dos módulos (`*.test.ts(x)`) e em `src/test/`. A cobertura é exigida apenas para `src/shared/**` e `src/features/auth/**`: 95% de linhas, statements e funções e 90% de ramos (RNF-11). O `lefthook` aplica Prettier e ESLint no `pre-commit`, commitlint no `commit-msg` e `typecheck` + testes no `pre-push`.

## Contrato da API

A versão do contrato fica fixada em `package.json` (`@gcc188-cooperativa/api-contract`). Ao atualizar essa versão:

```bash
npm install
npm run generate:api
```

O CI executa `npm run generate:api` e falha se `src/shared/api/schema.d.ts` divergir do pacote publicado. A leitura do GitHub Packages usa `NODE_AUTH_TOKEN`; no CI é usado o `GITHUB_TOKEN` com permissão `packages: read`.
