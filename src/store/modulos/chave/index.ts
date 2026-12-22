import { IChave }  from "../../../interfaces/IChave.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoChave } from "../../actions.ts";
import { mutacaoChave } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista } from "../../../services/funcoes.ts";

export interface IEstadoChave {
   chaves: IChave[]
}

const tabela = "chave";

export const chave: Module<IEstadoChave, IEstado> = {
   state: () => ({
      chaves: []
   }),
   mutations: {
      [mutacaoChave.LISTA](state, lista: IChave[]) {
         state.chaves = lista;
         ordenaLista(state.chaves);
      },
      [mutacaoChave.ADICIONA](state, obj: IChave) {
         state.chaves.push(obj);
         ordenaLista(state.chaves);
      },
      [mutacaoChave.ALTERA](state, obj: IChave) {
         const index = state.chaves.findIndex((c:IChave) => c.id === obj.id);
         if (index !== -1) {
            state.chaves[index] = obj;
            ordenaLista(state.chaves);
         }
      },
      [mutacaoChave.EXCLUI](state, id: number) {
         const index = state.chaves.findIndex((c:IChave) => c.id === id);
         if (index !== -1) {
            state.chaves.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoChave.LISTA](context) {
         return(
            banco
               .listaRegistrosPorUsuario(tabela, context.rootState.login.usuario?.id ?? 0)
               .then((lista) => {
                  context.commit(mutacaoChave.LISTA, lista);
               })
         );
      },
      [acaoChave.ADICIONA](context, obj: IChave) {
         const registro = { ...obj };
         if(!registro.idUsuario) {
            registro.idUsuario = context.rootState.login.usuario?.id ?? 0;
         }

         return(
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoChave.ADICIONA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar chave: ", error);
                  return(false);
               })
         );
      },
      [acaoChave.ALTERA](context, obj: IChave) {
         const registro = { ...obj };
         if(!registro.idUsuario) {
            registro.idUsuario = context.rootState.login.usuario?.id ?? 0;
         }

         return(
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoChave.ALTERA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar chave: ", error);
                  return(false);
               })
         );
      },
      async [acaoChave.EXCLUI](context, id: number): Promise<boolean> {
         const resultado = await banco.deleteData(tabela, id);
         if (resultado) {
            context.commit(mutacaoChave.EXCLUI, id);
         }
         return resultado;
      }
   }
};