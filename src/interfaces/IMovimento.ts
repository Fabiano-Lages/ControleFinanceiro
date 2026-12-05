export type TipoMovimento = 'C' | 'V';

export interface IMovimento {
   id: number;
   idInvestimento: number;
   data: string;
   tipo: TipoMovimento;
   valor: number;
   quantidade: number;
   total: number;
};
