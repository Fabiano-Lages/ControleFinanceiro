import { IGenerico } from "./IGenerico.ts";

export interface IUsuario extends IGenerico {
   login: string,
   email?: string;
   senha?: string;
   foto?: string;
}