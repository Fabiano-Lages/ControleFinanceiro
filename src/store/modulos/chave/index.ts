import { IChave }  from "../../../interfaces/IChave.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoChave } from "../../actions.ts";
import { mutacaoChave } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoChave {
   chaves: IChave[]
}

const tabela = "chave";

export const chave: Module<IEstadoChave, IEstado> = {
   mutations: {
      [mutacaoChave.LISTA](state, lista: IChave[]) {
         state.chaves = lista;
         ordenaLista(state.chaves);
      },
      [mutacaoChave.ADICIONA](state, chave: IChave) {
         state.chaves.push(chave);
         ordenaLista(state.chaves);
      },
      [mutacaoChave.ALTERA](state, chave: IChave) {
         const index = state.chaves.findIndex((c:IChave) => c.id === chave.id);
         if (index !== -1) {
            state.chaves[index] = chave;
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
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoChave.LISTA, lista);
               })
         );
      },
      [acaoChave.ADICIONA](context, chave: IChave) {
         const registro = { ...chave };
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
      [acaoChave.ALTERA](context, chave: IChave) {
         const registro = { ...chave };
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
      async [acaoChave.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "investimento",
               campo: ["idMoeda", "moeda"],
               mensagem: "Moeda está vinculada a um investimento."
            },
            {
               tabela: "saldoCorretora",
               campo: "idMoeda",
               mensagem: "Moeda possui lançamentos de caixa registrados."
            },
            {
               tabela: "historicoCotacao",
               campo: "idMoeda",
               mensagem: "Moeda possui histórico de cotações registrado."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoChave.EXCLUI, id);
         }
         return resultado;
      }
   }
};