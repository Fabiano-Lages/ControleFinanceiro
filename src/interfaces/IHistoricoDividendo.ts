export interface IHistoricoDividendo {
   id: number;
   data: string;
   idSaldo: number,
   idCorretora: number;
   idPapel: number;
   idMoeda: number;
   descricao: string;
   rendimento: number;
   imposto: number;
   valor: number;
};