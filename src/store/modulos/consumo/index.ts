import { IConsumo } from "../../../interfaces/IConsumo.ts";
import { IEstado } from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoConsumo } from "../../actions.ts";
import { mutacaoConsumo } from "../../mutations.ts";
import { Module } from "vuex";


const tabela = "consumo";

export interface IEstadoConsumo {
   consumos: IConsumo[]
}

const converteData = (data : string) : Date => {
   if(data.length == 10) {
      data += " 00:00:00";
   }
   return(new Date(data));
};

const trataDatas = (consumo:IConsumo) : void => {
   if(typeof(consumo.data) == "string") {
      consumo.data = converteData(consumo.data);
   }
   if(typeof(consumo.anterior) == "string") {
      consumo.anterior = converteData(consumo.anterior);
   }
   if(typeof(consumo.proxima) == "string") {
      consumo.proxima = converteData(consumo.proxima);
   }
};

export const consumo: Module<IEstadoConsumo, IEstado> = {
   state: () : IEstadoConsumo => ({
      consumos : []
   }),
   mutations: {
      [mutacaoConsumo.LISTA](state, lista : IConsumo[]) {
         lista.forEach(consumo => {
            trataDatas(consumo);
         });
         state.consumos = lista;
      },
      [mutacaoConsumo.ADICIONA](state, consumo: IConsumo) {
         trataDatas(consumo);

         state.consumos.push(consumo);
         state.consumos.sort((a,b) => a.data.getTime() - b.data.getTime());
      },
      [mutacaoConsumo.ALTERA](state, consumo: IConsumo) {
         const index = state.consumos.findIndex((c) => c.id === consumo.id);
         if (index !== -1) {
            trataDatas(consumo);
            state.consumos[index] = consumo;
            state.consumos.sort((a,b) => a.data.getTime() - b.data.getTime());
         }
      },
      [mutacaoConsumo.EXCLUI](state, id: number) {
         const index = state.consumos.findIndex((c) => c.id === id);
         if (index !== -1) {
            state.consumos.splice(index, 1);
         }
      }
   },
   actions: {
      [acaoConsumo.LISTA](context) {
         return(
            banco
               .listaRegistros(tabela)
               .then((lista) => {
                  context.commit(mutacaoConsumo.LISTA, lista);
               })
         );
      },
      async [acaoConsumo.ADICIONA](context, novoConsumo:IConsumo) {
         let sucesso = false;
         try {
            const registro = { ...novoConsumo };
            if(!registro.idUsuario) {
               registro.idUsuario = context.rootState.login.usuario?.id || 0;
            }
            registro.id = await banco.addData(tabela, registro);
            context.commit(mutacaoConsumo.ADICIONA, registro);
            sucesso = true;
         } catch (error) {
            console.error("Erro ao inicar controle de consumo: ", error);
         }
         return sucesso;
      },
      async [acaoConsumo.ALTERA](context, consumoAtualizado:IConsumo) {
         let sucesso = false;
         try {
            const registro = { ...consumoAtualizado };
            await banco.updateData(tabela, registro.id, registro);
            context.commit(mutacaoConsumo.ALTERA, registro);
            sucesso = true;
         } catch (error) {
            console.error("Erro ao alterar investimento: ", error);
         }
         return sucesso;
      },
      async [acaoConsumo.EXCLUI](context, id:number) {
         const resultado = await banco.deleteData(tabela, id);
         if (resultado) {
            context.commit(mutacaoConsumo.EXCLUI, id);
         }
         return resultado;
      }
   }
};