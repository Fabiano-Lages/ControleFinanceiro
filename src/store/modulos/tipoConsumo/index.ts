import { IGenerico } from "../../../interfaces/IGenerico.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoTipoConsumo } from "../../actions.ts";
import { mutacaoTipoConsumo } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoTipoConsumo {
   tipoConsumo: IGenerico[]
}

const tabela = "tipoConsumo";

export const tipoConsumo: Module<IEstadoTipoConsumo, IEstado> = {
   state: () => ({
      tipoConsumo: []
   }),
   mutations: {
      [mutacaoTipoConsumo.LISTA](state, lista: IGenerico[]) {
         state.tipoConsumo = lista;
         ordenaLista(state.tipoConsumo);
      },
      [mutacaoTipoConsumo.ADICIONA](state, tipoConsumo: IGenerico) {
         state.tipoConsumo.push(tipoConsumo);
         ordenaLista(state.tipoConsumo);
      },
      [mutacaoTipoConsumo.ALTERA](state, tipoConsumo: IGenerico) {
         const index = state.tipoConsumo.findIndex((c) => c.id === tipoConsumo.id);
         if (index !== -1) {
            state.tipoConsumo[index] = tipoConsumo;
            ordenaLista(state.tipoConsumo);
         }
      },
      [mutacaoTipoConsumo.EXCLUI](state, id: number) {
         const index = state.tipoConsumo.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.tipoConsumo.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoTipoConsumo.LISTA](context) {
         return (
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoTipoConsumo.LISTA, lista);
               })
         );
      },
      [acaoTipoConsumo.ADICIONA](context, tipoConsumo: IGenerico) {
         const registro = { ...tipoConsumo };
         return (
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoTipoConsumo.ADICIONA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar tipo de consumo: ", error);
                  return (false);
               })
         );
      },
      [acaoTipoConsumo.ALTERA](context, tipoConsumo: IGenerico) {
         const registro = { ...tipoConsumo };
         return (
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoTipoConsumo.ALTERA, registro);
                  return (true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar tipo de consumo: ", error);
                  return (false);
               })
         );
      },
      async [acaoTipoConsumo.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "consumo",
               campo: ["idTipo", "tipo"],
               mensagem: "Tipo de consumo está vinculado a um consumo."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoTipoConsumo.EXCLUI, id);
         }
         return resultado;
      }
   }
};