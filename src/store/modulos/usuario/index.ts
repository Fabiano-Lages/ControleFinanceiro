import { IUsuario }  from "../../../interfaces/IUsuario.ts";
import { IEstado }  from "../../../interfaces/IEstado.ts";
import { banco } from "../../../services/banco.ts";
import { acaoUsuario } from "../../actions.ts";
import { mutacaoUsuario } from "../../mutations.ts";
import { Module } from "vuex";
import { gerarHashSenha, verificarSenha } from "../../../services/criptografia.ts";
import { IGooglePayload } from "../../../utils/googleAuth.ts";

export interface IEstadoUsuario {
   usuario?: IUsuario
}

const tabela = "usuario";

export const usuario: Module<IEstadoUsuario, IEstado> = {
   state: () : IEstadoUsuario => ({
      usuario: undefined
   }),
   mutations: {
      [mutacaoUsuario.LOGIN](state, login: IUsuario) {
         state.usuario = { ...login, senha: undefined };
      },
      [mutacaoUsuario.DESLOGAR](state) {
         state.usuario = undefined;
      }
   },
   actions: {
      async [acaoUsuario.CONECTA](context, credenciais: IUsuario) {
         let retorno = true;
         try {
            if (!credenciais.login || !credenciais.senha) {
               retorno = false;
            } else {
               const usuarios = (await banco.listaRegistros(tabela)) as IUsuario[];
   
               const usuarioEncontrado = usuarios.find(
                  (u) => u.login?.trim().toLowerCase() === credenciais.login?.trim().toLowerCase()
               );
   
               if (!usuarioEncontrado || !usuarioEncontrado.senha) {
                  retorno = false;
               } else {
                  const senhaValida = await verificarSenha(credenciais.senha, usuarioEncontrado.senha);
                  if (!senhaValida) {
                     retorno = false;
                  } else {
                     context.commit(mutacaoUsuario.LOGIN, usuarioEncontrado);
                  }
               }
            }
         } catch (error) {
            console.error("Erro ao realizar login: ", error);
            retorno = false;
         }

         return(retorno);
      },
      async [acaoUsuario.LOGIN_GOOGLE](context, credenciais: IGooglePayload) {
         let retorno = true;
         try {
            if (!credenciais.email) {
               retorno = false;
            } else {
               const usuarios = (await banco.listaRegistros(tabela)) as IUsuario[];
   
               const usuarioEncontrado = usuarios.find(
                  (u) => u.email?.trim().toLowerCase() === credenciais.email?.trim().toLowerCase()
               );
   
               if (!usuarioEncontrado) {
                  const loginNormalizado = credenciais.email.trim().split('@')[0];
                  const jaExiste = usuarios.some(
                     (u) => u.login?.trim().toLowerCase() === loginNormalizado.toLowerCase()
                  );

                  if (jaExiste) {
                     console.warn("Login já cadastrado.");
                     retorno = false;
                  } else {
                     const senhaCriptografada = await gerarHashSenha(credenciais.sub);
                     
                     const registro: Partial<IUsuario> = {
                        nome: credenciais.name,
                        email: credenciais.email,
                        login: loginNormalizado,
                        senha: senhaCriptografada,
                        foto: credenciais?.picture
                     };
         
                     const id = await banco.addData(tabela, registro);
                     registro.id = id;
                     
                     context.commit(mutacaoUsuario.LOGIN, registro);
                  }
               } else {
                  if(credenciais.picture && usuarioEncontrado.foto != credenciais.picture) {
                     usuarioEncontrado.foto = credenciais.picture;
                     await banco.updateData(tabela, usuarioEncontrado.id, usuarioEncontrado);
                  }

                  context.commit(mutacaoUsuario.LOGIN, usuarioEncontrado);
               }
            }
         } catch (error) {
            console.error("Erro ao realizar login: ", error);
            retorno = false;
         }

         return(retorno);
      },
      [acaoUsuario.DESCONECTA](context) {
         context.commit(mutacaoUsuario.DESLOGAR);
      },
      async [acaoUsuario.NOVO_USUARIO](context, novoUsuario: IUsuario) {
         let retorno = true;
         try {
            if (!novoUsuario.login || !novoUsuario.senha) return false;

            const loginNormalizado = novoUsuario.login.trim();

            const usuarios = (await banco.listaRegistros(tabela)) as IUsuario[];
            const jaExiste = usuarios.some(
               (u) => u.login?.trim().toLowerCase() === loginNormalizado.toLowerCase()
            );

            if (jaExiste) {
               console.warn("Login já cadastrado.");
               retorno = false;
            } else {
               const senhaCriptografada = await gerarHashSenha(novoUsuario.senha);
   
               const registro: IUsuario = {
                  ...novoUsuario,
                  login: loginNormalizado,
                  senha: senhaCriptografada
               };
   
               const id = await banco.addData(tabela, registro);
               registro.id = id;
   
               context.commit(mutacaoUsuario.LOGIN, registro);
            }
         } catch (error) {
            console.error("Erro ao adicionar usuário: ", error);
            retorno = false;
         }

         return(retorno);
      }
   }
};