import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoConcessionaria } from "../../actions.ts";
import { mutacaoConcessionaria } from "../../mutations.ts";
import { Module } from "vuex";
import { ordenaLista, excluirRegistroComVinculos, IResultadoExclusao } from "../../../services/funcoes.ts";
import { IConcessionaria } from "../../../interfaces/IConcessionaria.ts";

export interface IEstadoConcessionaria {
   concessionarias: IConcessionaria[]
}

const tabela = "concessionaria";

export const concessionaria: Module<IEstadoConcessionaria, IEstado> = {
   state: () : IEstadoConcessionaria => ({
      concessionarias: []
   }),
   mutations: {
      [mutacaoConcessionaria.LISTA](state, lista: IConcessionaria[]) {
         state.concessionarias = lista;
         ordenaLista(state.concessionarias);
      },
      [mutacaoConcessionaria.ADICIONA](state, concessionaria: IConcessionaria) {
         state.concessionarias.push(concessionaria);
         ordenaLista(state.concessionarias);
      },
      [mutacaoConcessionaria.ALTERA](state, concessionaria: IConcessionaria) {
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
      [acaoConcessionaria.ADICIONA](context, concessionaria: IConcessionaria) {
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
      [acaoConcessionaria.ALTERA](context, concessionaria: IConcessionaria) {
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