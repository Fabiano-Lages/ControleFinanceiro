# Controle Financeiro — Gestão de Investimentos

Aplicação web **Single Page Application (SPA)** *local-first* desenvolvida para controle pessoal de carteira de investimentos, acompanhamento de evolução patrimonial, movimentações financeiras e saldo em caixa por corretora. Possui suporte a **múltiplas moedas**, **múltiplos usuários** com autenticação local e armazenamento integral no navegador via **IndexedDB** (`FTL-Financeiro`), sem dependência de servidor externo.

---

## Funcionalidades

### Dashboard
* **Indicadores Consolidados:** Cartões de resumo exibindo **Patrimônio Total**, **Total em Ativos**, **Saldo em Caixa** e contagem de **Corretoras / Ativos**.
* **Resumo por Corretora / Banco:** Distribuição do saldo em caixa, valor em ativos, total consolidado, detalhamento por classe de ativo e percentual de participação no portfólio (`% Portfólio`).
* **Evolução por Data de Fechamento (Lotes):** Histórico consolidado dos fechamentos periódicos realizados em lote, exibindo a evolução do total em ativos, a variação financeira (`Dif. Período R$`) e o percentual (`% Período`) entre datas.
* **Rentabilidade Anual por Instituição:** Painel dedicado (`DashboardRentabilidadeAnual.vue`) com filtro de ano, tabela mensal comparativa por corretora, consolidado da carteira, rendimento em reais e patrimônio, além de um **gráfico combinado (Chart.js)** com eixo duplo (`%` e `R$`).
**Controle de Consumo:** Cartão de resumo com visão mensal e acumulada de consumo de serviços públicos (energia, água, gás, internet etc.), exibindo total mensal por concessionária.


### Carteira de Investimentos
* **Visão Consolidada:** Tabela detalhada com Corretora, Papel, Tipo de Investimento, Moeda, Quantidade, Custo Médio, Valor Local, Taxa de Câmbio e Valor convertido em Reais (`R$`), além de totalizadores de ativos, saldo em caixa e patrimônio total.
* **Filtros Dinâmicos:** Filtragem rápida por **Corretora**, **Tipo de Investimento** e **Papel**.
* **Cadastro e Manutenção de Ativos:** Inclusão, edição e exclusão de posições vinculando `(Corretora, Papel, Tipo de Investimento, Moeda)` sem duplicar o mesmo papel na mesma corretora.
* **Controle de Caixa por Corretora:**
  * Visualização do saldo disponível em caixa separado por corretora e moeda.
  * Registro de **Aporte / Retirada**, **Transferência** entre contas (na mesma moeda, com vínculo por `idTransferencia`), **Rendimentos / Proventos** (com filtros dinâmicos de papel e moeda por corretora) e consulta de **Extrato**.

### Movimentações e Atualização de Cotações
* **Registro de Movimentações (Compra e Venda):** Lançamento de operações com validação de saldo de cotas em vendas, recálculo cronológico de quantidade, custo médio e valor investido, e geração/remoção automática do lançamento correspondente (`COMPRA` / `VENDA`) no caixa da corretora. Suporta tanto ativos cotizados quanto renda fixa sem cotas.
* **Eventos Corporativos (Desdobramento / Split e Grupamento / Inplit):** Para ativos com controle por cota, permite registrar desdobramentos (`para > de`) e grupamentos (`de > para`) com cálculo automático pelo fator `para / de`, atualizando quantidade, custo médio e valor unitário local na carteira e gravando o evento em `movimento` (`'D'` ou `'G'`) **sem alterar o saldo em caixa**.
* **Histórico de Movimentações por Ativo:** Consulta cronológica de compras, vendas e eventos de cotas realizados no papel selecionado, com opção de exclusão de lançamentos.
* **Acompanhamento Individual do Papel:** Histórico de cotações do ativo selecionado com cálculo automático de diferença financeira (`Dif. R$`) e rentabilidade percentual (`%`).
* **Atualização de Cotações em Lote:** Modal dedicado para fechamento periódico da carteira em uma **Data de Referência**, registrando a taxa de câmbio por moeda (`historicoCotacao`) e o **Valor Unitário Local** de cada ativo (`historicoPreco`), exibindo em tempo real a diferença (`Dif. R$`) e variação (`%`) e alimentando diretamente a evolução histórica no Dashboard.

### Listas (Cadastros Auxiliares)
* **Corretoras:** Gestão de instituições financeiras e corretoras nacionais e internacionais (ex.: *Itaú, Rico, Avenue, Nomad, INCO, Interactive Brokers*).
* **Moedas:** Cadastro de moedas de operação e conversão (ex.: *BRL - Real, USD - Dólar, EUR - Euro*).
* **Papéis:** Cadastro de tickers e ativos financeiros (ex.: *FIIs, ETFs, CDB DI, VGBL*).
* **Tipos de Investimento:** Classificação por classe de ativo (ex.: *Ação BR, Ação US, FII BR, ETF BR, ETF US, REIT US, CDB, Tesouro Direto, Previdência Privada*).
* **Atalhos de Teclado e Integridade:** Suporte a atalhos (`Insert`, `Enter`, `Delete`, setas e `Escape`) e bloqueio automático de exclusão quando o registro possui vínculos em `papel`, `investimento`, `saldoCorretora` ou `historicoCotacao`.
* **Concessionárias:** Gestão de concessionárias de serviços públicos (ex.: *Light, Enel, Águas de Jurtunaíba etc*).
* **Tipos de Consumo:** Gestão de tipos de consumo dos serviços das concessionárias contratadas (ex.: *Energia Elétrica, Água, Gás, Internet,unaíba etc*).

### Gestão de consumo de serviços
* **Abas por Concessionária:** Organização do acompanhamento em abas individuais por concessionária (`Consumo.vue`), exibindo o painel de controle e a tabela de registros históricos.
* **Início e Manutenção de Controle:** Abertura de ciclo de acompanhamento (`ModalInicioConsumo.vue`) vinculando concessionária, tipo de consumo, datas de referência (`anterior` e `próxima`), leitura inicial e consumo mínimo, com suporte a edição e exclusão.
* **Leituras Parciais e Previsão:** Registro de leituras intermediárias (`ModalLeituraConsumo.vue`) com cálculo automático de consumo acumulado, dias decorridos e faltantes, taxa diária, consumo previsto e valor total estimado.
* **Fechamento Mensal:** Encerramento do período (`ModalFechaMesConsumo.vue`) com registro de valor unitário, desconto, total final e flag `fechado`, isolado por `idUsuario` e integrado ao KPI **Controle de Consumo** no Dashboard.


### Segurança, Multi-usuário, Backup e Restauração
* **Autenticação Local e Multi-usuário:** Fluxos de cadastro, login e troca de senha com isolamento de dados por `idUsuario` e hash seguro de senhas (`PBKDF2-SHA256`).
* **Armazenamento Local (IndexedDB):** Todos os dados são persistidos no banco `FTL-Financeiro` no navegador, garantindo rapidez e funcionamento offline. A camada de persistência é abstraída pela interface `IRepositorioDados`, facilitando uma futura transição para API REST.
* **Backup e Restauração em JSON:** Exportação da base completa em formato `.json` — ideal para salvar em nuvem (Google Drive, OneDrive, Dropbox) — e restauração integral do banco a partir de um arquivo de backup.

---

## Tecnologias Utilizadas

* **Front-end:** Vue 3 (`^3.5.13` — Composition API / `defineComponent`) + TypeScript (`~5.8.3`)
* **Roteamento e Estado:** Vue Router (`^4.5.1`) + Vuex (`^4.1.0`)
* **Interface e Ícones:** Bootstrap (`^5.3.6` — Dark Theme) + Bootstrap Icons (`^1.13.1`)
* **Gráficos:** Chart.js
* **Build e Qualidade:** Vite (`^6.3.5`), `vue-tsc` (`^2.2.8`) e ESLint (`^9.26.0`)
* **Persistência e Backup:** IndexedDB (`FTL-Financeiro`) + Exportação/Importação JSON

---

## Estrutura de Navegação e Pastas

```text
├── Dashboard                # Visão geral, resumo por corretora, evolução e rentabilidade anual
├── Listas
│   ├── Corretora            # CRUD de corretoras e bancos
│   ├── Moeda                # CRUD de moedas
│   ├── Papel                # CRUD de ativos/ticke├s
│   ├── Tipo de Investimento # CRUD de categorias de ativos
│   ├── Concessionária       # CRUD de Concessionária dos serviços de consumo
│   └── Tipo de Consumo      # CRUD de categorias dos serviços de consumo
├── Investimentos            # Posição consolidada, caixa, movimentações, eventos de cotas e atualização em lote
└── Consumo                  # Controle de consumo dos serviços das concessionárias contratadas
```

### Arquitetura Principal (`src/`)
```text
src/
├── hooks/        # Hooks globais (ex.: notificações)
├── interfaces/   # Contratos TypeScript (IInvestimento, IMovimento, IRepositorioDados, etc.)
├── router/       # Definição das rotas da SPA
├── services/     # banco.ts (IndexedDB), estrutura.ts, calculos.ts, funcoes.ts e criptografia.ts
├── store/        # Vuex store e módulos por entidade
├── utils/        # Helpers puros (ex.: rentabilidadeAnual.ts)
├── views/        # Páginas principais (DashBoard, Investimentos e Listas)
└── components/   # Formulários, listagens, gráficos e modais operacionais
```

---

## Como Executar o Projeto

### Pré-requisitos
* Node.js (v18 ou superior)
* npm ou yarn

### Instalação e Scripts

```bash
# 1. Clone o repositório
git clone https://github.com/Fabiano-Lages/ControleFinanceiro.git

# 2. Acesse a pasta do projeto
cd ControleFinanceiro

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento (porta 5173)
npm run dev
```

Outros scripts disponíveis:
* `npm run build` — Executa a checagem de tipos (`vue-tsc -b`) e gera o build de produção (`vite build`).
* `npm run preview` — Sobe um servidor local para testar o build gerado.

---

## Autor

### Desenvolvido por Fabiano Teixeira Lages — FTL Softs