export interface ICartao {
   id: number;
   idUsuario: number;
   idBandeira: number,
   nome: string;           // Ex: "Itau Card", "XP", "Inter"
   diaVencimento: number;  // Ex: 6, 10, 20
   melhorDia: number;      // Ex: 28, 10, 31
   ativo: boolean;
}