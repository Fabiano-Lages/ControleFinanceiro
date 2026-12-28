export type TipoLancamentoSaldo =
   | 'APORTE'
   | 'RETIRADA'
   | 'TRANSFERENCIA_ENTRADA'
   | 'TRANSFERENCIA_SAIDA'
   | 'COMPRA'
   | 'VENDA'
   | 'PROVENTO'
   | 'DIVIDENDO';

export interface ISaldoCorretora {
   id: number;
   idCorretora: number;
   idMoeda: number;
   data: string;
   tipo: TipoLancamentoSaldo;
   rendimento?:number;
   imposto?: number;
   valor: number;
   descricao: string;
   idInvestimento?: number;
   idMovimento?: number;
   idPapel?: number;
   idUsuario?: number;
   idTransferencia?: string;
};

export interface IBotaoCash {
   nome: string, 
   tipo: string, 
   icone: string
}

export const ABAS_SALDO_CORRETORA = [
   'Rendimento',
   'Aporte',
   'Transferência',
   'Extrato'
] as const;

export const TITULO_ABAS_SALDO_CORRETORA = [
   'Rendimento / Dividendos',
   'Aporte / Retirada',
   'Transferência entre Corretoras',
   'Extrato de Caixa'
] as const;

export type AbaSaldoCorretora = (typeof ABAS_SALDO_CORRETORA)[number];