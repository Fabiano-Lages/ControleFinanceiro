import { Module } from "vuex";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoHistoricoDividendo } from "../../actions.ts";
import { mutacaoHistoricoDividendo } from "../../mutations.ts";
import { ordenarPorDataAsc, arredondar } from "../../../services/calculos.ts";
import { IResultadoExclusao } from "../../../services/funcoes.ts";
import { IHistoricoDividendo } from "../../../interfaces/IHistoricoDividendo.ts";

export interface IEstadoHistoricoDividendo {
   historicoDividendo: IHistoricoDividendo[];
}

const tabelaDividendo = "historicoDividendos";

export const historicoDividendo: Module<IEstadoHistoricoDividendo, IEstado> = {
   state: () => ({
      historicoDividendo: []
   }),
   mutations: {
      [mutacaoHistoricoDividendo.LISTA_DIVIDENDO](state, lista: IHistoricoDividendo[]) {
         state.historicoDividendo = ordenarPorDataAsc(lista);
      },
      [mutacaoHistoricoDividendo.SALVA_DIVIDENDO](state, registro: IHistoricoDividendo) {
         const index = state.historicoDividendo.findIndex((item) => item.id === registro.id);
         if (index !== -1) {
            state.historicoDividendo[index] = registro;
         } else {
            state.historicoDividendo.push(registro);
         }
         state.historicoDividendo = ordenarPorDataAsc(state.historicoDividendo);
      },
      [mutacaoHistoricoDividendo.EXCLUI_DIVIDENDO](state, idHistorico: number) {
         const index = state.historicoDividendo.findIndex((item) => item.id === idHistorico);
         if (index !== -1) {
            state.historicoDividendo.splice(index, 1);
         }
      }
   },
   actions: {
      async [acaoHistoricoDividendo.LISTA](context): Promise<void> {
         const idUsuario = context.rootState.login.usuario?.id ?? 0;
         const dividendos = (await banco.listaRegistrosPorUsuario<IHistoricoDividendo>(tabelaDividendo, idUsuario)) as IHistoricoDividendo[];
         context.commit(mutacaoHistoricoDividendo.LISTA_DIVIDENDO, dividendos);
      },
      async [acaoHistoricoDividendo.ADICIONA_DIVIDENDO](context, lancamento: Omit<IHistoricoDividendo, 'id'>): Promise<IResultadoExclusao> {
         let resultado: IResultadoExclusao = { sucesso: false };

         try {
            if (!context.state.historicoDividendo.length) {
               await context.dispatch(acaoHistoricoDividendo.LISTA);
            }

            const registro = { ...lancamento, valor: arredondar(lancamento.valor, 2) } as IHistoricoDividendo;
            const id = await banco.addData(tabelaDividendo, registro);
            registro.id = id;

            context.commit(mutacaoHistoricoDividendo.SALVA_DIVIDENDO, registro);

            resultado = { sucesso: true };
         } catch (error) {
            console.error("Erro ao atualizar histórico de dividendos: ", error);
            resultado = {
               sucesso: false,
               bloqueado: false,
               mensagem: "Ocorreu um erro ao atualizar histórico de dividendos."
            };
         }

         return resultado;
      },
      async [acaoHistoricoDividendo.EXCLUI_DIVIDENDO_ASSOCIADO](context, idSaldo: number): Promise<IResultadoExclusao> {
         const resultado : IResultadoExclusao = { sucesso: false };
         const hd = context.state.historicoDividendo.find(item => item.idSaldo == idSaldo);
         if(hd) {
            resultado.sucesso = await banco.deleteData(tabelaDividendo, hd.id);
            if(resultado.sucesso) {
               context.commit(mutacaoHistoricoDividendo.EXCLUI_DIVIDENDO, hd.id);
            }
         }

         return(resultado);
      }
   }
};
