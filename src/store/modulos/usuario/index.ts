import { IUsuario }  from "../../../interfaces/IUsuario.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoUsuario } from "../../actions.ts";
import { mutacaoUsuario } from "../../mutations.ts";
import { Module } from "vuex";

export interface IEstadoUsuario {
   usuario?: IUsuario
}

const tabela = "usuario";

export const usuario: Module<IEstadoUsuario, IEstado> = {
   mutations: {
      [mutacaoUsuario.LOGIN](state, login: IUsuario) {
         state.usuario = login;
      },
      [mutacaoUsuario.DESLOGAR](state) {
         state.usuario = undefined;
      }
   },
   actions: {
      [acaoUsuario.CONECTA](context, login: IUsuario) {
         context.commit(mutacaoUsuario.LOGIN, login);
      },
      [acaoUsuario.DESCONECTA](context) {
         context.commit(mutacaoUsuario.DESLOGAR);
      },
      [acaoUsuario.NOVO_USUARIO](context, novoUsuario: IUsuario) {
         const registro = { ...novoUsuario };
         return(
            banco
               .addData(tabela, registro)
               .then((id) => {
                  registro.id = id;
                  context.commit(mutacaoUsuario.LOGIN, registro);
                  return(true);
               })
               .catch((error) => {
                  console.error("Erro ao adicionar usuário]: ", error);
                  return(false);
               })
         );
      }
   }
};