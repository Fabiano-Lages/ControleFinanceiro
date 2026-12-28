import { ITipoInvestimento } from "../../../interfaces/ITipoInvestimento.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoTipoInvestimento } from "../../actions.ts";
import { mutacaoTipoInvestimento } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoTipoInvestimento {
   tipoInvestimentos: ITipoInvestimento[]
}

const tabela = "tipoInvestimento";

export const tipoInvestimento: Module<IEstadoTipoInvestimento, IEstado> = {
   state: () => ({
      tipoInvestimentos: []
   }),
   mutations: {
      [mutacaoTipoInvestimento.LISTA](state, lista: ITipoInvestimento[]) {
         state.tipoInvestimentos = lista;
         ordenaLista(state.tipoInvestimentos);
      },
      [mutacaoTipoInvestimento.ADICIONA](state, tipoInvestimento: ITipoInvestimento) {
         state.tipoInvestimentos.push(tipoInvestimento);
         ordenaLista(state.tipoInvestimentos);
      },
      [mutacaoTipoInvestimento.ALTERA](state, tipoInvestimento: ITipoInvestimento) {
         const index = state.tipoInvestimentos.findIndex((c) => c.id === tipoInvestimento.id);
         if (index !== -1) {
            state.tipoInvestimentos[index] = tipoInvestimento;
            ordenaLista(state.tipoInvestimentos);
         }
      },
      [mutacaoTipoInvestimento.EXCLUI](state, id: number) {
         const index = state.tipoInvestimentos.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.tipoInvestimentos.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoTipoInvestimento.LISTA](context) {
         return (
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoTipoInvestimento.LISTA, lista);
               })
         );
      },
      [acaoTipoInvestimento.ADICIONA](context, tipoInvestimento: ITipoInvestimento) {
         const registro = { ...tipoInvestimento };
         return (
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoTipoInvestimento.ADICIONA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar tipo de investimento: ", error);
                  return (false);
               })
         );
      },
      [acaoTipoInvestimento.ALTERA](context, tipoInvestimento: ITipoInvestimento) {
         const registro = { ...tipoInvestimento };
         return (
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoTipoInvestimento.ALTERA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar tipo de investimento: ", error);
                  return (false);
               })
         );
      },
      async [acaoTipoInvestimento.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "papel",
               campo: "idTipoInvestimento",
               mensagem: "Tipo de investimento está vinculado a um papel."
            },
            {
               tabela: "investimento",
               campo: ["idTipoInvestimento", "tipo"],
               mensagem: "Tipo de investimento está vinculado a um investimento."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoTipoInvestimento.EXCLUI, id);
         }
         return resultado;
      }
   }
};