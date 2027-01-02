export interface ILancamentoCartao {
   id: number;
   idUsuario: number;
   idFatura: number,
   idMoeda: number,
   data: string,
   idFornecedor: number | null,
   descricao: string;
   valorLocal: number,
   taxaConversao: number,
   valor: number;
   assinatura: boolean,
   parcelado: boolean,
   totalParcelas: number | null,
   parcela: number | null,
   conferido: boolean
};