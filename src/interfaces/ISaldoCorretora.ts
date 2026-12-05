export type TipoLancamentoSaldo =
   | 'APORTE'
   | 'RETIRADA'
   | 'TRANSFERENCIA_ENTRADA'
   | 'TRANSFERENCIA_SAIDA'
   | 'COMPRA'
   | 'VENDA'
   | 'PROVENTO';

export interface ISaldoCorretora {
   id: number;
   idCorretora: number;
   idMoeda: number;
   data: string;
   tipo: TipoLancamentoSaldo;
   valor: number;
   descricao: string;
   idInvestimento?: number;
   idMovimento?: number;
   idTransferencia?: string;
};
