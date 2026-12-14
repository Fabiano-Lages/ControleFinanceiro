import { IResultado } from "./IResultado.ts";

export interface IRepositorioDados {
   addData<T extends object>(tabela: string, data: T): Promise<number>;
   getData<T>(tabela: string, id: number): Promise<T | undefined>;
   listaRegistros<T>(tabela: string): Promise<T[]>;
   listaRegistrosPorUsuario<T>(tabela: string, idUsuario: number): Promise<T[]>;
   findData(tabela: string, campo: string | string[], valor: string | number): Promise<boolean>;
   updateData<T extends object>(tabela: string, id: number, updatedData: T): Promise<boolean>;
   deleteData(tabela: string, id: number): Promise<boolean>;
   estaVazio(): Promise<boolean>;
   exportDatabase(): Promise<IResultado>;
   importDatabase(bancoJson: Record<string, object[]>): Promise<IResultado>;
}