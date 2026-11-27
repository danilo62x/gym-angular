# Academia / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de gestão de academia em Angular 19 + Tailwind: site público (planos, modalidades) e área de gestão com dashboard (alunos ativos, check-ins, retenção), alunos e matrículas, grade de aulas, fichas de treino, check-in e financeiro (mensalidades). i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Alunos, planos e matrículas com status
- Grade semanal de aulas com lotação
- Fichas de treino e check-in de alunos
- Dashboard: ativos, check-ins, retenção
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Modalidades: Aulas e grade
- Alunos: Ficha e frequência
- Aulas: Grade semanal e lotação
- Dashboard: Ativos e retenção

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `recepcao@academia.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, gym, layout, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/gym-react
- Vue 3: https://github.com/danilo62x/gym-vue3
- Laravel 11: https://github.com/danilo62x/gym-laravel
- HTML estático: https://github.com/danilo62x/gym-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
