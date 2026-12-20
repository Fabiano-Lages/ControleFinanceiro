// 'C': Compra | 'V': Venda | 'D': Desdobramento (Split) | 'G': Grupamento (Inplit)
export type TipoMovimento = 'C' | 'V' | 'D' | 'G';

export interface IMovimento {
   id: number;
   idInvestimento: number;
   idUsuario: number;
   data: string;
   tipo: TipoMovimento;
   valor: number;
   quantidade: number;
   total: number;
   descricao?: string;
   proporcaoDe?: number;
   proporcaoPara?: number;
};
