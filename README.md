# Controle Financeiro — Gestão de Investimentos

Aplicação web *Single Page Application* (SPA) desenvolvida para controle pessoal de carteira de investimentos, acompanhamento de evolução patrimonial, movimentações financeiras e saldo em caixa por corretora, com suporte a múltiplas moedas e armazenamento local no navegador.

---

## Funcionalidades

### Dashboard
* **Indicadores Consolidados:** Cartões de resumo exibindo **Patrimônio Total**, **Total em Ativos**, **Saldo em Caixa** e contagem de **Corretoras / Ativos**.
* **Resumo por Corretora / Banco:** Distribuição do saldo em caixa, valor em ativos, total consolidado, detalhamento por classe de ativo e percentual de participação no portfólio (`% Portfólio`).
* **Evolução por Data de Fechamento (Lotes):** Histórico consolidado dos fechamentos periódicos realizados em lote, exibindo a evolução do total em ativos, a variação financeira (`Dif. Período R$`) e o percentual (`% Período`) entre datas.

### Carteira de Investimentos
* **Visão Consolidada:** Tabela detalhada com Corretora, Papel, Tipo de Investimento, Moeda, Quantidade, Custo Médio, Valor Local, Taxa de Câmbio e Valor convertido em Reais (`R$`), além de totalizadores de ativos, saldo em caixa e patrimônio total.
* **Filtros Dinâmicos:** Filtragem rápida por **Corretora**, **Tipo de Investimento** e **Papel**.
* **Cadastro e Manutenção de Ativos:** Inclusão, edição e exclusão de posições vinculando corretora, papel, tipo de investimento e moeda de manutenção.
* **Controle de Caixa por Corretora:**
  * Visualização do saldo disponível em caixa por corretora e moeda.
  * Registro de **Aporte / Retirada**, **Transferência** entre contas e consulta de **Extrato**.

### Movimentações e Atualização de Cotações
* **Registro de Movimentações (Compra e Venda):** Lançamento de operações com cálculo de saldo previsto em caixa após a operação e suporte tanto a ativos cotizados quanto a renda fixa sem cotas.
* **Histórico de Movimentações por Ativo:** Consulta cronológica de compras e vendas realizadas no papel selecionado, exibindo quantidade atual, custo médio e valor investido, com opção de exclusão de lançamentos.
* **Acompanhamento Individual do Papel:** Histórico de cotações do ativo selecionado com cálculo automático de diferença financeira (`Dif. R$`) e rentabilidade percentual (`%`).
* **Atualização de Cotações em Lote:** Modal dedicado para fechamento periódico da carteira em uma **Data de Referência**, permitindo informar a taxa de câmbio, editar o **Valor Unitário Local** de todos os ativos ativos (com opção para exibir também ativos com quantidade zerada), visualizar em tempo real a diferença (`Dif. R$`) e variação (`%`) de cada papel e salvar o lote completo — alimentando diretamente a evolução histórica no Dashboard.

### Listas (Cadastros Auxiliares)
* **Corretoras:** Gestão de instituições financeiras e corretoras nacionais e internacionais (ex.: *Itaú, Rico, Avenue, Nomad, INCO, Interactive Brokers*).
* **Moedas:** Cadastro de moedas de operação e conversão (ex.: *BRL - Real, USD - Dólar, EUR - Euro*).
* **Papéis:** Cadastro de tickers e ativos financeiros (ex.: *FIIs, ETFs, CDB DI, VGBL*).
* **Tipos de Investimento:** Classificação por classe de ativo (ex.: *Ação BR, Ação US, FII BR, ETF BR, ETF US, REIT US, CDB, Tesouro Direto, Previdência Privada*).

### Persistência Local, Backup e Restauração
* **Armazenamento Local (IndexedDB):** Todos os dados são persistidos localmente no banco de dados nativo do navegador, garantindo rapidez e funcionamento offline sem dependência de servidor externo.
* **Backup e Restauração em JSON:** Exportação da base completa em formato `.json` — permitindo salvar o arquivo em pastas sincronizadas na nuvem (como Google Drive, OneDrive ou Dropbox) para segurança e portabilidade — e restauração integral do banco de dados a partir de um arquivo de backup JSON.

---

## Tecnologias Utilizadas

* **Front-end:** Vue 3 (Composition API / `defineComponent`) + TypeScript
* **Build Tool:** Vite
* **Gerenciamento de Estado:** Vuex
* **Estilização e Layout:** HTML5, CSS3 e Bootstrap (Dark Theme)
* **Persistência e Backup:** IndexedDB + Exportação/Importação JSON

---

## Como Executar o Projeto

### Pré-requisitos
* Node.js (v18 ou superior)
* npm ou yarn

---

## Estrutura de Navegação
```bash
├── Dashboard                # Visão geral, resumo por corretora e evolução por fechamento
├── Listas
│   ├── Corretora            # CRUD de corretoras e bancos
│   ├── Moeda                # CRUD de moedas
│   ├── Papel                # CRUD de ativos/tickers
│   └── Tipo de Investimento # CRUD de categorias de ativos
└── Investimentos            # Posição consolidada, caixa, movimentações e atualização em lote
```

### Instalação e Execução

```bash
# 1. Clone o repositório
git clone [https://github.com/Fabiano-Lages/ControleFinanceiro.git](https://github.com/Fabiano-Lages/ControleFinanceiro)

# 2. Acesse a pasta do projeto
cd ControleFinanceiro

# 3. Instale as dependências
npm install

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

## Autor

### Desenvolvido por Fabiano Teixeira Lages — FTL Softs
