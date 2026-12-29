export interface ITipoResumo {
   nome: string,
   valor: number
};

export interface IResumoCorretora {
   idCorretora: number,
   nome: string,
   tipos: ITipoResumo[],
   saldoCaixaReal: number,
   totalAtivosReal: number,
   totalGeralReal: number,
   percentualPortfolio: number
};