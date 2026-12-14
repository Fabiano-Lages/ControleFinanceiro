export interface IInvestimento {
   id: number;
   idCorretora: number;
   idPapel: number;
   idTipoInvestimento: number;
   idMoeda: number;
   idUsuario: number;
   quantidade: number;
   custoMedio: number;
   valorInvestido: number;
   valorUnitarioLocal: number;
   valorLocal: number;
   taxa: number;
   valorReal: number;
};
