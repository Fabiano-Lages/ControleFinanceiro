import { IEstrutura } from "../interfaces/IEstrutura.ts";

export const estrutura = [
   {
      tabela: 'corretora',
      campos: ["nome"],
      indices: ["nome"]
   },
   {
      tabela: 'tipoInvestimento',
      campos: ["nome", "controlePorCota"],
      indices: ["nome"]
   },
   {
      tabela: 'papel',
      campos: ["nome", "idTipoInvestimento"],
      indices: ["nome"]
   },
   {
      tabela: 'moeda',
      campos: ["nome"],
      indices: ["nome"]
   },
   {
      tabela: 'investimento',
      campos: ["idCorretora", "idPapel", "idTipoInvestimento", "idMoeda", "quantidade", "custoMedio", "valorInvestido", "valorUnitarioLocal", "valorLocal", "taxa", "valorReal", "idUsuario"],
      indices: ["idCorretora", "idPapel", "*idCorretora,idPapel,idUsuario", "idUsuario"]
   },
   {
      tabela: 'historicoPreco',
      campos: ["idInvestimento", "data", "quantidade", "valorUnitarioLocal", "valorAtualLocal", "taxa", "valorUnitario", "valorAtual", "diferenca", "percentual"],
      indices: ["idInvestimento", "data"]
   },
   {
      tabela: 'historicoCotacao',
      campos: ["data", "idMoeda", "taxa"],
      indices: ["data", "idMoeda"]
   },
   {
      tabela: 'historicoDividendos',
      campos: ["data", "idCorretora", "idSaldo", "idPapel", "idMoeda", "descricao", "rendimento", "imposto", "valor", "idUsuario"],
      indices: ["idSaldo", "data", "idUsuario"]
   },
   {
      tabela: 'historicoRendimentos',
      campos: ["idInvestimento", "data", "valor"],
      indices: ["idInvestimento", "data"]
   },
   {
      tabela: 'historicoCambio',
      campos: ["idInvestimento", "data", "valorLocal", "valorUS", "IOF", "cotacao"],
      indices: ["idInvestimento", "data"]
   },
   {
      tabela: 'movimento',
      campos: ["idInvestimento", "data", "tipo", "valor", "quantidade", "total", "descricao", "proporcaoDe", "proporcaoPara", "idUsuario"],
      indices: ["idInvestimento", "data", "idUsuario"]
   },
   {
      tabela: 'saldoCorretora',
      campos: ["idCorretora", "idMoeda", "data", "tipo", "valor", "descricao", "idInvestimento", "idMovimento", "idTransferencia", "idUsuario"],
      indices: ["idCorretora", "idMoeda", "data", "idUsuario"]
   },
   {
      tabela: "usuario",
      campos: ["nome", "login", "email", "senha"],
      indices: ["nome", "login", "email"]
   },
   {
      tabela: "chave",
      campos: ["nome", "valor", "idUsuario"],
      indices: ["nome", "idUsuario"]
   },
   {
      tabela: "consumo",
      campos: ["data", "idTipo", "idConcessionaria", "anterior", "proxima", "inicio", "atual", "minimo", "consumo", "uso_diario", "valor_unitario", "desconto", "total_final", "idUsuario", "fechado"],
      indices: ["data", "idTipo", "idConcessionaria", "idUsuario"]
   },
   {
      tabela: 'concessionaria',
      campos: ["nome", "regraDePreco", "numeroCliente", "numeroContrato"],
      indices: ["nome"]
   },
   {
      tabela: 'tipoConsumo',
      campos: ["nome"],
      indices: ["nome"]
   },
   {
      tabela: 'bandeira',
      campos: ["nome"],
      indices: ["nome"]
   },
   {
      tabela: 'fornecedor',
      campos: ["nome"],
      indices: ["nome"]
   },
   {
      tabela: 'cartao',
      campos: ["idUsuario", "nome", "idBandeira", "diaVencimento", "melhorDia", "ativo"],
      indices: ["nome", "idUsuario"]
   },
   {
      tabela: 'faturaCartao',
      campos: ["idUsuario", "idCartao", "vencimento", "dataPagamento", "valor", "valorConferido", "valorPago", "multa", "pago"],
      indices: ["idCartao", "vencimento", "idUsuario"]
   },
   {
      tabela: 'lancamentoCartao',
      campos: ["idUsuario", "idFornecedor", "idFatura", "idMoeda", "data", "descricao", "valorLocal", "taxaConversao", "valor", "assinatura", "parcelado", "totalParcelas", "parcela", "conferido"],
      indices: ["idFatura", "data", "idUsuario", "idFornecedor"]
   },
   {
      tabela: 'itemOrcamento',
      campos: ["idUsuario", "tipo", "idFornecedor", "descricao", "dia", "valorPadrao", "periodicidade", "dataInicio", "dataFim", "realizados"],
      indices: ["tipo", "dataInicio", "idUsuario", "idFornecedor"]
   }
] as IEstrutura[];