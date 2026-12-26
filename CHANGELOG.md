# Changelog

Todas as mudanças relevantes deste projeto são registradas neste arquivo. O histórico
abaixo usa apenas tags e commits existentes no repositório; as próximas versões são
geradas pelo Release Please a partir de commits convencionais.

## [0.5.0](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.4.2...v0.5.0) (2026-12-26)


### Features

* **clientes:** restringir listagem do motorista à identificação ([#83](https://github.com/gcc188-cooperativa/gcc188-front/issues/83)) ([75b3700](https://github.com/gcc188-cooperativa/gcc188-front/commit/75b3700eb845061a692d9743046f4815a724fb70))
* **ui:** alinhar barra superior e troca de senha ao protótipo ([#87](https://github.com/gcc188-cooperativa/gcc188-front/issues/87)) ([5eb4ebc](https://github.com/gcc188-cooperativa/gcc188-front/commit/5eb4ebc5f57a75c8af380db0189f87840afd0ed3))


### Bug Fixes

* **lint:** remover supressões de exhaustive-deps ([6a2a46d](https://github.com/gcc188-cooperativa/gcc188-front/commit/6a2a46d13f9a6dbba8704cbc22e23831ed017556))

## [0.4.2](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.4.1...v0.4.2) (2026-12-21)


### Bug Fixes

* **ui:** corrigir responsividade e fidelidade ao prototipo ([#76](https://github.com/gcc188-cooperativa/gcc188-front/issues/76)) ([279f762](https://github.com/gcc188-cooperativa/gcc188-front/commit/279f762939674f25c23fd8be94dfffed5219a4e4))

## [0.4.1](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.4.0...v0.4.1) (2026-12-18)


### Bug Fixes

* **shared:** carregar todas as páginas nas opções da API ([#66](https://github.com/gcc188-cooperativa/gcc188-front/issues/66)) ([474cff1](https://github.com/gcc188-cooperativa/gcc188-front/commit/474cff1e009fed716fef1cbde51013461b508c92))

## [0.4.0](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.3.0...v0.4.0) (2026-12-15)


### Features

* **shared:** consumir pacote npm do contrato ([#61](https://github.com/gcc188-cooperativa/gcc188-front/issues/61)) ([ff93e9f](https://github.com/gcc188-cooperativa/gcc188-front/commit/ff93e9f6527d1ee0d581769794d51b4127fd3c7c))

## [0.3.0](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.2.0...v0.3.0) (2026-12-13)


### Features

* promoção da Sprint 2 com testes, correções de NaN e CI de container ([#53](https://github.com/gcc188-cooperativa/gcc188-front/issues/53)) ([1272f1e](https://github.com/gcc188-cooperativa/gcc188-front/commit/1272f1ef5ae55525aeefe7bc79ee942c35000e15))


### Bug Fixes

* **pagamentos:** evita NaN no resumo financeiro ([39fd59c](https://github.com/gcc188-cooperativa/gcc188-front/commit/39fd59c1e35ed2e85c4d571f69a2770d37c6bccb))
* **painel:** evita NaN nos indicadores do dashboard ([965d806](https://github.com/gcc188-cooperativa/gcc188-front/commit/965d806f1d3dd72bfa8d76f6669e42939bfeaaf3))
* **relatorios:** evita NaN em percentuais e roscas ([c6da9c0](https://github.com/gcc188-cooperativa/gcc188-front/commit/c6da9c0d48963c95b396da0932b35205a0cce650))
* **ui:** adiciona conversão numérica segura contra NaN ([f37f2b2](https://github.com/gcc188-cooperativa/gcc188-front/commit/f37f2b21ea8d8cd50cf9521a9989edd66465db58))
* **ui:** protege componentes de exibição contra NaN ([a162a5c](https://github.com/gcc188-cooperativa/gcc188-front/commit/a162a5c174cd63a148b25bf2690d4e758b175125))

## [0.2.0](https://github.com/gcc188-cooperativa/gcc188-front/compare/v0.1.0...v0.2.0) (2026-11-25)

### Features

* promove a interface da Sprint 2 para `master` ([#52](https://github.com/gcc188-cooperativa/gcc188-front/pull/52)) ([1964579](https://github.com/gcc188-cooperativa/gcc188-front/commit/1964579))
* aplica o tema do protótipo em autenticação, painel, cadastros, contratos, pagamentos, despesas, relatórios e usuários
* reorganiza layout, providers, tema e componentes compartilhados, com ícones e fontes versionados

### Bug Fixes

* estabiliza mocks e utilitários de teste

### Build System

* adiciona build Docker e publica a imagem no GHCR
* versiona `.dockerignore` do front

### Documentation

* documenta as regras de uso do Git no README do front

## 0.1.0 (2026-11-10)

### Documentation

* reserva o repositório front para a implementação da interface web na sprint seguinte (D03) ([2c7d447](https://github.com/gcc188-cooperativa/gcc188-front/commit/2c7d447))
* descreve as regras de Git e o `.gitignore` iniciais do repositório
