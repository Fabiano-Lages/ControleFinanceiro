import { IPapel }  from "../../../interfaces/IPapel.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoPapel } from "../../actions.ts";
import { mutacaoPapel } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoPapel {
   papeis: IPapel[]
}

const tabela = "papel";

export const papel: Module<IEstadoPapel, IEstado> = {
   mutations: {
      [mutacaoPapel.LISTA](state, lista: IPapel[]) {
         state.papeis = lista;
         ordenaLista(state.papeis);
      },
      [mutacaoPapel.ADICIONA](state, papel: IPapel) {
         state.papeis.push(papel);
         ordenaLista(state.papeis);
      },
      [mutacaoPapel.ALTERA](state, papel: IPapel) {
         const index = state.papeis.findIndex((c) => c.id === papel.id);
         if (index !== -1) {
            state.papeis[index] = papel;
            ordenaLista(state.papeis);
         }
      },
      [mutacaoPapel.EXCLUI](state, id: number) {
         const index = state.papeis.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.papeis.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoPapel.LISTA](context) {
         return(
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoPapel.LISTA, lista);
               })
         );
      },
      [acaoPapel.ADICIONA](context, papel: IPapel) {
         const registro = { ...papel };
         return(
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoPapel.ADICIONA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar papel: ", error);
                  return(false);
               })
         );
      },
      [acaoPapel.ALTERA](context, papel: IPapel) {
         const registro = { ...papel };
         return(
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoPapel.ALTERA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar o papel: ", error);
                  return(false);
               })
         );
      },
      async [acaoPapel.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "investimento",
               campo: ["idPapel", "papel"],
               mensagem: "Papel está vinculado a um investimento."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoPapel.EXCLUI, id);
         }
         return resultado;
      }
   }
};