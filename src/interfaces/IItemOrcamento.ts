export type TipoOrcamento = "RECEITA" | "DESPESA" | "INVESTIMENTO";
export type Periodicidade = "UNICA" | "MENSAL" | "ANUAL";

export interface IItemOrcamento {
   id: number;
   idUsuario: number;
   tipo: TipoOrcamento;
   descricao: string;       // Ex: "Salário", "TIM", "Seguro Residencial", "FII"
   dia?: number | null;     // Dia de vencimento/recebimento
   valorPadrao: number;
   periodicidade: Periodicidade;
   dataInicio: string;      // YYYY-MM-DD
   dataFim?: string | null; // null = ativo por tempo indeterminado
   // Substitui o fundo cinza e guarda valores variáveis de cada mês (ex: Light, Água)
   realizados: Record<string, {
      valor: number;
      conferido: boolean;
   }>; // chave = "YYYY-MM", ex: "2026-07"
};