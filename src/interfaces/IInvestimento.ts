export interface IInvestimento {
   id: number;
   idCorretora: number;
   idPapel: number;
   idTipoInvestimento: number;
   idMoeda: number;
   quantidade: number;
   custoMedio: number;
   valorInvestido: number;
   valorUnitarioLocal: number;
   valorLocal: number;
   taxa: number;
   valorReal: number;
};
