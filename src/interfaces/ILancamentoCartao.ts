export interface ILancamentoCartao {
   id: number;
   idUsuario: number;
   idCartao: number;
   idFornecedor: number | null,
   descricao: string;       // Ex: "Amazon Marketplace", "Tim Online"
   valor: number;           // Valor da parcela ou do mês
   valorTotal?: number;     // Valor total da compra (útil para parcelamentos)
   dataInicio: string;      // YYYY-MM-DD (mês da 1ª cobrança na fatura)
   // Para compras parceladas:
   parcelas?: number;       // Ex: 3, 6, 10 (null/undefined se à vista ou recorrente)
   // Para despesas fixas no cartão (ex: Prudential, Tim Online):
   recorrente: boolean;
   dataFim?: string | null; // null = continua aparecendo até encerrar
   // O "fundo cinza" da planilha:
   mesesConferidos: string[]; // Ex: ["2026-01", "2026-02", "2026-07"]
}