export interface IFaturaCartao {
    id: number;
    idUsuario: number,
    idCartao: number,
    vencimento: string,
    dataPagamento: string,
    valor: number,
    valorConferido: number,
    valorPago: number,
    multa: number,
    pago: boolean
};