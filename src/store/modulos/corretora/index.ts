import { IGenerico }  from "../../../interfaces/IGenerico.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoCorretora } from "../../actions.ts";
import { mutacaoCorretora } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoCorretora {
   corretoras: IGenerico[]
}

const tabela = "corretora";

export const corretora: Module<IEstadoCorretora, IEstado> = {
   mutations: {
      [mutacaoCorretora.LISTA](state, lista: IGenerico[]) {
         state.corretoras = lista;
         ordenaLista(state.corretoras);
      },
      [mutacaoCorretora.ADICIONA](state, corretora: IGenerico) {
         state.corretoras.push(corretora);
         ordenaLista(state.corretoras);
      },
      [mutacaoCorretora.ALTERA](state, corretora: IGenerico) {
         const index = state.corretoras.findIndex((c) => c.id === corretora.id);
         if (index !== -1) {
            state.corretoras[index] = corretora;
            ordenaLista(state.corretoras);
         }
      },
      [mutacaoCorretora.EXCLUI](state, id: number) {
         const index = state.corretoras.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.corretoras.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoCorretora.LISTA](context) {
         return(
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoCorretora.LISTA, lista);
               })
         );
      },
      [acaoCorretora.ADICIONA](context, corretora: IGenerico) {
         const registro = { ...corretora };
         return(
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoCorretora.ADICIONA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar corretora: ", error);
                  return(false);
               })
         );
      },
      [acaoCorretora.ALTERA](context, corretora: IGenerico) {
         const registro = { ...corretora };
         return(
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoCorretora.ALTERA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar corretora: ", error);
                  return(false);
               })
         );
      },
      async [acaoCorretora.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "investimento",
               campo: ["idCorretora", "corretora"],
               mensagem: "Corretora está vinculada a um investimento."
            },
            {
               tabela: "saldoCorretora",
               campo: "idCorretora",
               mensagem: "Corretora possui lançamentos de caixa registrados."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoCorretora.EXCLUI, id);
         }
         return resultado;
      }
   }
};