import { IConsumo } from "../../../interfaces/IConsumo.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoConsumo } from "../../actions.ts";
import { mutacaoConsumo } from "../../mutations.ts";
import { Module } from "vuex";


const tabela = "consumo";

export interface IEstadoConsumo {
   consumos: IConsumo[]
}

export const consumo: Module<IEstadoConsumo, IEstado> = {
   state: () : IEstadoConsumo => ({
      consumos : []
   }),
   mutations: {
      [mutacaoConsumo.LISTA](state, lista : IConsumo[]) {
         state.consumos = lista;
      }
   },
   actions: {
      [acaoConsumo.LISTA](context) {
         return(
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoConsumo.LISTA, lista);
               })
         );
      }
   }
};