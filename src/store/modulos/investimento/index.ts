import { Module } from "vuex";
import { IInvestimento } from "../../../interfaces/IInvestimento.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoInvestimento } from "../../actions.ts";
import { mutacaoInvestimento } from "../../mutations.ts";
import { excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoInvestimento {
   investimentos: IInvestimento[];
}

const tabela = "investimento";

export const investimento: Module<IEstadoInvestimento, IEstado> = {
   state: () => ({
      investimentos: []
   }),
   mutations: {
      [mutacaoInvestimento.LISTA](state, lista: IInvestimento[]) {
         state.investimentos = lista;
      },
      [mutacaoInvestimento.ADICIONA](state, novoInvestimento: IInvestimento) {
         state.investimentos.push(novoInvestimento);
      },
      [mutacaoInvestimento.ALTERA](state, investimentoAlterado: IInvestimento) {
         const index = state.investimentos.findIndex((item) => item.id === investimentoAlterado.id);
         if (index !== -1) {
            state.investimentos[index] = investimentoAlterado;
         }
      },
      [mutacaoInvestimento.EXCLUI](state, id: number) {
         const index = state.investimentos.findIndex((item) => item.id === id);
         if (index !== -1) {
            state.investimentos.splice(index, 1);
         }
      }
   },
   actions: {
      async [acaoInvestimento.LISTA](context): Promise<void> {
         const idUsuario = context.rootState.login.usuario?.id ?? 0;
         const lista = (await banco.listaRegistrosPorUsuario<IInvestimento>(tabela, idUsuario)) as IInvestimento[];
         context.commit(mutacaoInvestimento.LISTA, lista);
      },
      async [acaoInvestimento.ADICIONA](context, novoInvestimento: IInvestimento): Promise<boolean> {
         let sucesso = false;
         try {
            const registro = { ...novoInvestimento };
            if(!registro.idUsuario) {
               registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }
            const id = await banco.addData(tabela, registro);
            registro.id = id;
            context.commit(mutacaoInvestimento.ADICIONA, registro);
            sucesso = true;
         } catch (error) {
            console.error("Erro ao adicionar investimento: ", error);
         }
         return sucesso;
      },
      async [acaoInvestimento.ALTERA](context, investimentoAtualizado: IInvestimento): Promise<boolean> {
         let sucesso = false;
         try {
            const registro = { ...investimentoAtualizado };
            await banco.updateData(tabela, registro.id, registro);
            context.commit(mutacaoInvestimento.ALTERA, registro);
            sucesso = true;
         } catch (error) {
            console.error("Erro ao alterar investimento: ", error);
         }
         return sucesso;
      },
      async [acaoInvestimento.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "movimento",
               campo: "idInvestimento",
               mensagem: "Investimento possui movimentações de compra/venda registradas."
            },
            {
               tabela: "historicoPreco",
               campo: "idInvestimento",
               mensagem: "Investimento possui histórico de cotações registrado."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoInvestimento.EXCLUI, id);
         }
         return resultado;
      }
   }
};
