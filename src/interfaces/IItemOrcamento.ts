export type TipoOrcamento = "RECEITA" | "DESPESA" | "APORTE";
export type Periodicidade = "UNICA" | "MENSAL" | "ANUAL";

export interface IItemOrcamento {
   id: number;
   idUsuario: number;
   tipo: TipoOrcamento;
   idFornecedor: number | null,
   descricao: string;
   dia: number;
   valorPadrao: number;
   periodicidade: Periodicidade;
   dataInicio: string;
   dataFim?: string | null;
   realizados: Record<string, {
      valor: number;
      conferido: boolean;
   }>;
};