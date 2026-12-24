import { IGenerico }  from "../../../interfaces/IGenerico.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoConcessionaria } from "../../actions.ts";
import { mutacaoConcessionaria } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";

export interface IEstadoConcessionaria {
   concessionarias: IGenerico[]
}

const tabela = "concessionaria";

export const concessionaria: Module<IEstadoConcessionaria, IEstado> = {
   mutations: {
      [mutacaoConcessionaria.LISTA](state, lista: IGenerico[]) {
         state.concessionarias = lista;
         ordenaLista(state.concessionarias);
      },
      [mutacaoConcessionaria.ADICIONA](state, concessionaria: IGenerico) {
         state.concessionarias.push(concessionaria);
         ordenaLista(state.concessionarias);
      },
      [mutacaoConcessionaria.ALTERA](state, concessionaria: IGenerico) {
         const index = state.concessionarias.findIndex((c) => c.id === concessionaria.id);
         if (index !== -1) {
            state.concessionarias[index] = concessionaria;
            ordenaLista(state.concessionarias);
         }
      },
      [mutacaoConcessionaria.EXCLUI](state, id: number) {
         const index = state.concessionarias.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.concessionarias.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoConcessionaria.LISTA](context) {
         return(
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoConcessionaria.LISTA, lista);
               })
         );
      },
      [acaoConcessionaria.ADICIONA](context, concessionaria: IGenerico) {
         const registro = { ...concessionaria };
         return(
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoConcessionaria.ADICIONA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar concessionaria: ", error);
                  return(false);
               })
         );
      },
      [acaoConcessionaria.ALTERA](context, concessionaria: IGenerico) {
         const registro = { ...concessionaria };
         return(
            banco
               .updateData(tabela, registro.id, registro)
               .then(() => {
                  context.commit(mutacaoConcessionaria.ALTERA, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao alterar concessionaria: ", error);
                  return(false);
               })
         );
      },
      async [acaoConcessionaria.EXCLUI](context, id: number): Promise<IResultadoExclusao> {
         const resultado = await excluirRegistroComVinculos(tabela, id, [
            {
               tabela: "consumo",
               campo: ["idConcessionaria", "concessionaria"],
               mensagem: "Concessionaria está vinculada a um consumo."
            }
         ]);
         if (resultado.sucesso) {
            context.commit(mutacaoConcessionaria.EXCLUI, id);
         }
         return resultado;
      }
   }
};