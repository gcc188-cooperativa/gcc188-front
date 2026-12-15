# gcc188-front

SPA React + TypeScript + Mantine do Sistema de Gestão da Cooperativa, implementada
contra o contrato OpenAPI do backend.

## Stack implementada

- **UI:** React 19, Vite 7, Mantine 9 (incluindo `@mantine/form`), React Router 7 e
  `dayjs`.
- **Dados:** `@tanstack/react-query`, `openapi-fetch` e tipos gerados com
  `openapi-typescript` (`src/shared/api/schema.d.ts`).
- **Qualidade:** Vitest, Testing Library, MSW, `vitest-axe`, ESLint, Prettier,
  commitlint e lefthook.

**Dívida postergada (B4):** Orval, Zod e React Hook Form **não** fazem parte da stack
atual. A adoção foi postergada; os formulários usam Mantine Form. O
`src/shared/api/schema.d.ts` é gerado a partir do pacote npm
`@gcc188-cooperativa/api-contract` (versão fixada em `package.json`) com
`npm run generate:api`.

O pacote do contrato está no GitHub Packages e exige token mesmo sendo público. O
`.npmrc` lê `NODE_AUTH_TOKEN`; localmente use `export NODE_AUTH_TOKEN=$(gh auth token)`
antes de `npm ci`/`npm install`. No CI, o `GITHUB_TOKEN` com `packages: read` é usado.

| Comando                                       | O que faz                                                                                                                  |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                 | Vite com proxy de `/api` para `localhost:8080` (mesma origem, D28)                                                         |
| `npm run dev:mock`                            | API simulada por MSW, sem backend. Login: `adm@`, `fin@`, `mot@`, `cli@` ou `novo@coop.example`, senha `senha-correta-123` |
| `npm run generate:api`                        | Regenera `src/shared/api/schema.d.ts` a partir do pacote npm do contrato                                                   |
| `npm test`                                    | Vitest + Testing Library + MSW + vitest-axe, com cobertura                                                                 |
| `npm run lint` / `format:check` / `typecheck` | Verificações do CI                                                                                                         |

Os dados e cenários simulados ficam em `src/mocks/` (contrato pendente, rascunho,
pagamento em atraso, erros 409/422) e são os mesmos dos testes.

## Branches e releases

O repositório segue um Git Flow adaptado:

- `develop` é a linha de integração e o branch padrão do GitHub; recebe PRs de
  `feat/*`, `fix/*`, `docs/*`, `chore/*`, `ci/*`, `test/*` e `hotfix/*`, integrados
  por _squash merge_.
- `master` recebe apenas promoções de `develop` ou PRs do Release Please
  (`release-please--*`), com _merge commit_. Não há `latest` publicado pela CI de
  branch.

As versões são geradas pelo [Release Please](https://github.com/googleapis/release-please)
a partir de _Conventional Commits_. A configuração está em
`release-please-config.json`, o baseline em `.release-please-manifest.json` e o
histórico em `CHANGELOG.md`.

- Tags Git: `vX.Y.Z` (ex.: `v0.3.0`).
- Baseline atual: `0.3.0`.
- A release publica as imagens `X.Y.Z`, `X.Y` e `latest`.

## Container Docker

A imagem de produção é construída pela CI (`.github/workflows/ci.yml`) somente depois
que formatação, lint, typecheck, testes, build e auditoria passam. O workflow de
release (`.github/workflows/release.yml`) constrói a imagem da tag recém-criada.

| Tag                                                    | Quando é publicada                      |
| ------------------------------------------------------ | --------------------------------------- |
| `ghcr.io/gcc188-cooperativa/gcc188-front:edge`         | push em `develop`                       |
| `ghcr.io/gcc188-cooperativa/gcc188-front:sha-<commit>` | push em `develop` ou `master`           |
| `ghcr.io/gcc188-cooperativa/gcc188-front:X.Y.Z`        | release criada pelo Release Please      |
| `ghcr.io/gcc188-cooperativa/gcc188-front:X.Y`          | release criada pelo Release Please      |
| `ghcr.io/gcc188-cooperativa/gcc188-front:latest`       | release criada pelo Release Please      |

Pull requests apenas constroem a imagem, sem publicar.

```bash
docker run --rm -p 8080:8080 ghcr.io/gcc188-cooperativa/gcc188-front:edge
# SPA em http://localhost:8080; healthcheck em /healthz
```

Para construir localmente:
`NODE_AUTH_TOKEN=$(gh auth token) docker build --secret id=npm_token,env=NODE_AUTH_TOKEN -t gcc188-front .`

## Regras de uso do Git (tarefa #21)

- **Ramos:** _Git Flow_ adaptado (Design, cap. 3) — `develop` recebe PRs de `feat/*`,
  `fix/*`, `docs/*`, `chore/*`, `ci/*`, `test/*` e `hotfix/*`, revisados e integrados
  por _squash merge_; `master` contém apenas versões publicadas. Tags de versão
  (ex.: `v0.2.0`) marcam baselines e são criadas pelo Release Please.
- **Commits:** _Conventional Commits_ `tipo(escopo): descrição (RF-xxx-NN)`, com escopo
  da área tocada (`app`, `auth`, `ui`, `usuarios`, `cooperados`, `clientes`,
  `contratos`, `pagamentos`, `despesas`, `painel`, `relatorios`, `shared`, `test`,
  `deps`, `docs`, `docker`, `ci`). Ex.: `feat(contratos): ajusta formulário de
  contrato (RF-CTR-02)`. O hook de _commit_ valida com commitlint; o de _pre-commit_
  aplica Prettier e ESLint; o de _pre-push_ executa `typecheck` e os testes.
- **Pastas:** código em `src/`, testes ao lado dos módulos e em `src/test/`, mocks em
  `src/mocks/`, fontes versionadas em `public/fonts/` com origens e hashes em
  `FONTES.md`.
- **Artefatos:** `.gitignore` cobre dependências, `dist/`, cobertura e ambiente local;
  `.dockerignore` evita copiar esses arquivos para a imagem.

## Governança

- Título de PR validado por `amannn/action-semantic-pull-request`.
- Mensagens de commit validadas por commitlint (`@commitlint/config-conventional`).
- PRs para `master` só são aceitos de `develop` ou `release-please--*`.
- Dependabot atualiza npm, GitHub Actions e Docker semanalmente com alvo em `develop`.
- CODEOWNERS e template de PR estão em `.github/`.
