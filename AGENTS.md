# AGENTS.md — Controle Financeiro

Este documento resume a arquitetura, dependências, estrutura de arquivos e fluxos principais do projeto **Controle Financeiro** para referência futura.

---

## 1. Visão Geral e Stack

Aplicação web **SPA (Single Page Application)** *local-first* para controle financeiro e gestão de carteira de investimentos, sem backend externo. Toda a persistência ocorre localmente no navegador via **IndexedDB** (`FTL-Financeiro`).

### Dependências Principais (`package.json`)
- **Framework UI:** `vue` (`^3.5.13`)
- **Roteamento:** `vue-router` (`^4.5.1`)
- **Gerenciamento de Estado:** `vuex` (`^4.1.0`)
- **Estilização e Ícones:** `bootstrap` (`^5.3.6`), `bootstrap-icons` (`^1.13.1`)
- **Gráficos:** `chart.js`
- **Build e Tipagem:** `vite` (`^6.3.5`), `typescript` (`~5.8.3`), `vue-tsc` (`^2.2.8`)
- **Linting:** `eslint` (`^9.26.0`), `typescript-eslint`, `eslint-plugin-vue`

### Scripts
- `npm run dev` — servidor de desenvolvimento Vite (`host: true`, porta `5173`)
- `npm run build` — checagem de tipos (`vue-tsc -b`) + build de produção (`vite build`)
- `npm run preview` — preview do build gerado

---

## 2. Convenções de Código e Estilo

- **Idioma do domínio:** Português (nomes de arquivos, rotas, tabelas, interfaces e mensagens de UI).
- **Ponto único de saída:** Funções utilitárias e de serviço (ex.: `banco.ts`, `calculos.ts`) seguem o padrão de entrada única e um único `return` ao final, evitando *early returns*.
- **ESLint:** Ponto e vírgula obrigatório (`"semi": ["error", "always"]`), `vue/multi-word-component-names` desativado.
- **TypeScript:** `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Serialização IndexedDB:** Objetos reativos do Vue (`Proxy`) são convertidos com `toRaw` recursivo (`serializarDado` em `src/services/banco.ts`) antes de gravação no IndexedDB para evitar `DataCloneError`.

---

## 3. Estrutura de Pastas e Arquivos

```text
ControleFinanceiro/
├── index.html                  # Ponto HTML (Bootstrap CSS/JS + /src/main.ts)
├── package.json                # Dependências e scripts
├── tsconfig.json / .app / .node
├── eslint.config.js            # Regras ESLint + Vue + TypeScript
├── vite.config.ts              # Configuração Vite
├── public/
│   ├── css/style.css           # Estilos globais
│   └── img/logo.png            # Logo da aplicação
└── src/
    ├── main.ts                 # Inicializa IndexedDB (await banco.iniciaBanco()), Router e Store
    ├── App.vue                 # Shell principal (CabecalhoSite + MenuSite + router-view + NotificacoesApp)
    ├── router/
    │   └── index.ts            # Rotas: /, /corretora, /moeda, /papel, /tipoinvestimento, /concessionaria, /tipoconsumo, /bandeira, /cartao, /fornecedor, /investimentos, /consumo, /fatura, /orcamento
    ├── hooks/
    │   └── Notificador.ts      # Hook para disparo de notificações globais
    ├── interfaces/             # Contratos TypeScript do domínio e estado
    │   ├── IEstado.ts          # Tipagem do estado raiz do Vuex
    │   ├── IEstrutura.ts       # Schema das tabelas/índices do IndexedDB
    │   ├── IGenerico.ts        # Base { id, nome }
    │   ├── IInvestimento.ts    # Posição de ativo por corretora/papel/moeda
    │   ├── IMovimento.ts       # Compra ('C'), Venda ('V'), Desdobramento ('D') e Grupamento ('G')
    │   ├── IHistoricoPreco.ts  # Snapshot periódico de cotação e variação
    │   ├── IHistoricoCotacao.ts# Taxa de câmbio por moeda/data
    │   ├── IHistoricoDividendo.ts
    │   ├── IHistoricoRendimento.ts
    │   ├── ISaldoCorretora.ts  # Lançamentos de caixa por (Corretora + Moeda)
    │   ├── IPapel.ts / ITipoInvestimento.ts / IUsuario.ts
    │   ├── IConcessionaria.ts  # Concessionária com regraDePreco
    │   ├── IConsumo.ts         # Leitura, previsão, taxa diária, mínimo, desconto e fechamento mensal
    │   ├── IChave.ts           # Chaves/parâmetros por usuário
    │   ├── ICartao.ts / IFaturaCartao.ts / ILancamentoCartao.ts
    │   ├── IItemOrcamento.ts   # Itens de orçamento (RECEITA, DESPESA, APORTE) e realizados mensais
    │   ├── INotificacao.ts / IResultado.ts / IItemSaldo.ts / IRepositorioDados.ts
    ├── services/
    │   ├── banco.ts            # Abstração IndexedDB (CRUD, cursor findData, garanteTabela, import/export JSON)
    │   ├── estrutura.ts        # Definição das object stores e índices do banco "FTL-Financeiro"
    │   ├── calculos.ts         # Recálculo de posição, custo médio, variação periódica, saldos e formatação
    │   ├── funcoes.ts          # Ordenação, notificações (mensagem, notificarSalvamento, notificarExclusao) e exclusão com vínculos
    │   └── criptografia.ts     # Utilitários de criptografia/hash (ex.: autenticação local)
    ├── utils/
    │   ├── rentabilidadeAnual.ts # Cálculo puro de rentabilidade mensal por instituição e carteira
    │   └── googleAuth.ts         # Integração com Google Identity Services (login OAuth)
    ├── types/
    │   └── google.d.ts           # Declarações TypeScript para Google Identity Services
    ├── store/
    │   ├── index.ts            # Store Vuex raiz + registro dos módulos
    │   ├── actions.ts          # Constantes de actions por módulo
    │   ├── mutations.ts        # Constantes de mutations por módulo
    │   └── modulos/
    │       ├── corretora/
    │       ├── moeda/
    │       ├── papel/
    │       ├── tipoinvestimento/
    │       ├── investimento/
    │       ├── movimento/
    │       ├── historicoPreco/
    │       ├── historicoDividendo/
    │       ├── saldoCorretora/
    │       ├── tipoinvestimento/
    │       ├── concessionaria/
    │       ├── tipoConsumo/
    │       ├── consumo/
    │       ├── chave/
    │       ├── bandeira/
    │       ├── cartao/
    │       ├── fornecedor/
    │       ├── faturaCartao/
    │       ├── lancamentoCartao/
    │       ├── itemOrcamento/
    │       └── usuario/
    ├── views/
    │   ├── DashBoard.vue       # Consolidado patrimonial, resumo por corretora e evolução por data
    │   ├── Investimentos.vue   # Carteira de ativos, filtros, caixa das corretoras e modais operacionais
    │   ├── Consumo.vue         # Controle de consumo por concessionária (leitura, previsão e fechamento mensal)
    │   ├── Fatura.vue          # Faturas e lançamentos de cartão por abas, com parcelamento automático
    │   ├── Orcamento.vue       # Orçamento anual (Receitas + Mês anterior, Cartões, Despesas e Aportes)
    │   ├── ListaBandeira.vue / ListaCartao.vue / ListaFornecedor.vue
    │   ├── ListaConcessionarias.vue
    │   ├── ListaCorretoras.vue
    │   ├── ListaMoedas.vue
    │   ├── ListaPapel.vue
    │   ├── ListaTipoConsumo.vue
    │   └── ListaTipoInvestimento.vue
    └── components/
        ├── CabecalhoSite.vue / MenuSite.vue / MenuControle.vue / TituloListas.vue / NotificacoesApp.vue
        ├── ListagemGenerica.vue / ListagemPapeis.vue / ListagemTipoInvestimento.vue / ListagemConcessionaria.vue / ListagemTipoConsumo.vue
        ├── RegistroGenerico.vue / RegistroConsumo.vue / RegistroInvestimentoLote.vue / ControlesEdicao.vue
        ├── FormularioGenerico.vue / FormularioPapel.vue / FormularioTipoInvestimento.vue / FormularioConcessionaria.vue
        ├── FormularioAporte.vue / FormularioRendimento.vue / FormularioTransferencia.vue
        ├── ControleFiltroInvestimento.vue / ControleInvestimento.vue / ControleMovimento.vue / ControleCash.vue / ControleConsumo.vue / ControleCotacoesLote.vue
        ├── TabelaInvestimento.vue / TabelaConsumo.vue / RegistroInvestimento.vue / ListaSaldos.vue / PainelExtratoCorretora.vue / PainelConcessionaria.vue
        ├── CampoDecimal.vue / DashboardRentabilidadeAnual.vue / DashboardControleConsumo.vue / BotaoGoogle.vue
        └── Modais: ModalInvestimento.vue, ModalMovimento.vue, ModalListaMovimentos.vue,
            ModalEventoCotas.vue, ModalHistoricoPapel.vue, ModalAtualizacaoLote.vue, ModalSaldoCorretora.vue,
            ModalInicioConsumo.vue, ModalLeituraConsumo.vue, ModalFechaMesConsumo.vue, ModalChave.vue,
            ModalLancamentoCartao.vue, ModalFaturaCartao.vue, ModalItemOrcamento.vue,
            ModalInicio.vue, ModalLogin.vue, ModalCadastro.vue, ModalTrocarSenha.vue, ModalRestaurarBanco.vue
```

---

## 4. Fluxos Principais

1. **Inicialização e Autenticação (`src/main.ts` -> `src/services/banco.ts`):**
   - `banco.iniciaBanco()` solicita persistência (`navigator.storage.persist()` quando disponível) e abre o banco `FTL-Financeiro` antes da montagem da aplicação Vue.
   - `garanteTabela(tabela)` cria automaticamente *object stores* novas definidas em `estrutura.ts` incrementando a versão do IndexedDB.
   - Suporta autenticação local (`ModalLogin.vue`, `ModalCadastro.vue`, `criptografia.ts`) e login com Google via Google Identity Services (`BotaoGoogle.vue`, `googleAuth.ts`), exibindo nome/foto do usuário no cabeçalho/menu.

2. **Cadastros Auxiliares (`Corretora`, `Moeda`, `Tipo de Investimento`, `Papel`):**
   - Views de listagem carregam dados via Vuex (`LISTA`) e permitem inclusão, edição, exclusão e atalhos de teclado (`Insert`, `Enter`, `Delete`, setas, `Escape`).
   - Exclusões passam por `excluirRegistroComVinculos` + `banco.findData`, bloqueando remoção quando há vínculos em `papel`, `investimento`, `saldoCorretora` ou `historicoCotacao`.

3. **Carteira de Investimentos e Movimentações (`Investimentos.vue`):**
   - **Investimento:** Vincula `(idCorretora, idPapel, idTipoInvestimento, idMoeda)` sem duplicar o mesmo papel na mesma corretora.
   - **Compra / Venda (`movimento`):** Valida saldo de cotas em vendas, recalcula cronologicamente `quantidade`, `custoMedio` e `valorInvestido` (`calcularPosicaoPorMovimentos`), e gera/remove automaticamente o lançamento correspondente (`COMPRA` / `VENDA`) em `saldoCorretora`.
   - **Desdobramento (Split) e Grupamento (Inplit):** Disponíveis em `ControleMovimento.vue` / `ModalEventoCotas.vue` quando o investimento selecionado possui `controlePorCota`. Utiliza o fator `para / de` (Desdobramento: `para > de`; Grupamento: `de > para`), atualizando `quantidade` (`arredondar(qtd * fator, 6)`), `custoMedio` (`arredondar(valorInvestido / novaQtd, 6)`) e `valorUnitarioLocal` (`arredondar(vlUnit / fator, 4)` quando > 0) no `investimento` preservando `idUsuario`. Grava em `movimento` via `acaoMovimento.EVENTO_COTAS` com `tipo: 'D' | 'G'`, `proporcaoDe`, `proporcaoPara`, `descricao`, `valor: 0` e `total: 0`, sem alterar `saldoCorretora`.

4. **Caixa das Corretoras e Bancos (`saldoCorretora`):**
   - Saldo separado por `(idCorretora, idMoeda)` calculado pela soma dos lançamentos assinados (`APORTE`, `RETIRADA`, `TRANSFERENCIA_ENTRADA`, `TRANSFERENCIA_SAIDA`, `COMPRA`, `VENDA`, `PROVENTO`).
   - Transferências entre corretoras ocorrem na mesma moeda e criam dois lançamentos vinculados por `idTransferencia`.

5. **Atualização em Lote e Dashboard (`historicoPreco`, `historicoCotacao`, `DashBoard.vue`):**
   - A atualização em lote registra a taxa de câmbio por moeda na data (`historicoCotacao`) e o preço unitário local de cada ativo (`historicoPreco`), calculando `valorAtual`, `diferenca` e `percentual` descontando aportes/resgates do período.
   - O `DashBoard.vue` consolida patrimônio total (ativos + caixa em R$), distribuição por corretora/tipo de investimento, evolução por data de fechamento, o painel `DashboardRentabilidadeAnual.vue` (tabela anual com filtro de ano + gráfico combinado Chart.js com eixo duplo `%` e `R$`) e o KPI `DashboardControleConsumo.vue` (gráfico de colunas por concessionária + linha `Total` nos últimos 12 meses).

6. **Controle de Consumo (`Concessionária`, `Tipo de Consumo`, `Consumo.vue`):**
   - **Cadastros auxiliares:** `ListaConcessionarias.vue` (com `regraDePreco`) e `ListaTipoConsumo.vue` gerenciam concessionárias e tipos de consumo com persistência em IndexedDB.
   - **Acompanhamento por concessionária (`Consumo.vue`):** Organizado em abas por concessionária (`ControleConsumo.vue` + `PainelConcessionaria.vue` + `TabelaConsumo.vue`).
   - **Ciclo de leitura e fechamento:** Permite iniciar/editar/excluir o controle (`ModalInicioConsumo.vue`), registrar leituras parciais (`ModalLeituraConsumo.vue`) calculando consumo acumulado, taxa diária, consumo previsto e total estimado, e realizar o fechamento mensal (`ModalFechaMesConsumo.vue`) com registro de valor unitário, desconto, total e flag `fechado`, isolado por `idUsuario`.

7. **Fatura de Cartão e Orçamento (`Bandeira`, `Cartão`, `Fornecedor`, `Fatura.vue`, `Orcamento.vue`):**
   - **Fatura de Cartão (`Fatura.vue`):** Organizada em abas por cartão ativo (`ICartao`), com filtro de ano, status mensal da fatura (`ModalFaturaCartao.vue`) e lançamentos (`ModalLancamentoCartao.vue`) com suporte a moeda estrangeira, conferência e parcelamento automático nos meses consecutivos, recalculando o total da `faturaCartao`.
   - **Orçamento (`Orcamento.vue`):** Consolida os blocos **RECEITAS (+)** (incluindo a linha automática `Mês anterior` com a sobra do mês precedente), **CARTÕES (-)** (integrado automaticamente a `faturaCartao`), **DESPESAS (-)** e **INVESTIMENTOS / APORTES (-)** (subtraídos do resultado mensal), com edição de valores realizados por mês e cadastro via `ModalItemOrcamento.vue`, isolados por `idUsuario`.
