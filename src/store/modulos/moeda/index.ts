import { IGenerico } from "../../../interfaces/IGenerico.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoMoeda } from "../../actions.ts";
import { mutacaoMoeda } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoMoeda {
   moedas: IGenerico[]
}

const tabela = "moeda";

export const moeda: Module<IEstadoMoeda, IEstado> = {
   mutations: {
      [mutacaoMoeda.LISTA](state, lista: IGenerico[]) {
         state.moedas = lista;
         ordenaLista(state.moedas);
      },
      [mutacaoMoeda.ADICIONA](state, moeda: IGenerico) {
         state.moedas.push(moeda);
         ordenaLista(state.moedas);
      },
      [mutacaoMoeda.ALTERA](state, moeda: IGenerico) {
         const index = state.moedas.findIndex((c: IGenerico) => c.id === moeda.id);
         if (index !== -1) {
            state.moedas[index] = moeda;
            ordenaLista(state.moedas);
         }
      },
      [mutacaoMoeda.EXCLUI](state, id: number) {
         const index = state.moedas.findIndex((c: IGenerico) => c.id === id);
         if (index !== -1) {
            state.moedas.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoMoeda.LISTA](context) {
         return (
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoMoeda.LISTA, lista);
               })
         );
      },
      [acaoMoeda.ADICIONA](context, moeda: IGenerico) {
         const registro = { ...moeda };
         return (
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoMoeda.ADICIONA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar moeda: ", error);
                  return (false);
               })
         );
      },
      [acaoMoeda.ALTERA](context, moeda: IGenerico) {
         const registro = { ...moeda };
         return (
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoMoeda.ALTERA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar moeda: ", error);
                  return (false);
               })
         );
      },
      async [acaoMoeda.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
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
            },
            {
               tabela: "historicoDividendos",
               campo: "idMoeda",
               mensagem: "Moeda possui histórico de dividendos registrado."
            },
            {
               tabela: "lancamentoCartao",
               campo: "idMoeda",
               mensagem: "Moeda possui lançamentos de cartão registrados."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoMoeda.EXCLUI, id);
         }
         return resultado;
      }
   }
};