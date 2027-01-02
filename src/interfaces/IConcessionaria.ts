import { IGenerico } from "./IGenerico.ts";

export interface IConcessionaria extends IGenerico {
   regraDePreco: string,
   numeroCliente?: string,
   numeroContrato?: string
};