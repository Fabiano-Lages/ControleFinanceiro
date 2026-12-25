<template>
   <form @submit.prevent="cadastrar">
      <div class="mb-3">
         <label for="cad-nome" class="form-label">Nome:</label>
         <input
            id="cad-nome"
            type="text"
            class="form-control"
            v-model.trim="formCadastro.nome"
            placeholder="Seu nome completo"
            required
            autofocus
         />
      </div>
      <div class="mb-3">
         <label for="login-email" class="form-label">Login:</label>
         <input
            id="login-login"
            type="text"
            class="form-control"
            v-model.trim="formCadastro.login"
            placeholder="login"
            required
            autofocus
         />
      </div>
      <div class="mb-3">
         <label for="cad-email" class="form-label">E-mail:</label>
         <input
            id="cad-email"
            type="email"
            class="form-control"
            v-model.trim="formCadastro.email"
            placeholder="seuemail@exemplo.com"
            required
         />
      </div>

      <div class="row g-2 mb-3">
         <div class="col-md-6">
            <label for="cad-senha" class="form-label">Senha:</label>
            <input
               id="cad-senha"
               type="password"
               class="form-control"
               v-model="formCadastro.senha"
               placeholder="Crie uma senha"
               required
            />
         </div>
         <div class="col-md-6">
            <label for="cad-confirma" class="form-label">Confirmar Senha:</label>
            <input
               id="cad-confirma"
               type="password"
               class="form-control"
               v-model="formCadastro.confirmarSenha"
               placeholder="Repita a senha"
               required
            />
         </div>
      </div>

      <div class="d-grid mt-4">
         <button type="submit" class="btn btn-success">
            Concluir Cadastro
         </button>
      </div>

      <div class="text-center mt-3 pt-2 border-top border-secondary">
         <span class="text-light small">Já possui cadastro? </span>
         <a
            href="#"
            class="link-info text-decoration-none fw-semibold small"
            @click.prevent="alternarModo(false)"
         >
            Voltar para o login
         </a>
      </div>
   </form>
</template>

<script lang="ts">
   import { defineComponent, reactive } from 'vue';
   import { useStore } from "../store/index.ts";
   import { IUsuario } from "../interfaces/IUsuario.ts";
   import { mensagem } from '../services/funcoes.ts';
   import { acaoUsuario } from '../store/actions.ts';

   export default defineComponent({
      name: "ModalCadastro",
      emits: ["alterarModo", "usuarioCadastrado"],
      setup(_, {emit}) {
         const store = useStore();
         const formCadastro = reactive({
            nome: "",
            login: "",
            email: "",
            senha: "",
            confirmarSenha: ""
         });

         const cadastrar = async (): Promise<void> => {
            if (formCadastro.senha === formCadastro.confirmarSenha) {
               const novoUsuario: Partial<IUsuario> = {
                  nome: formCadastro.nome,
                  login: formCadastro.login,
                  email: formCadastro.email,
                  senha: formCadastro.senha
               };

               const sucesso = await store.dispatch(acaoUsuario.NOVO_USUARIO, novoUsuario);

               if (sucesso) {
                  mensagem("Sucesso", "Usuário Cadastrado", "Usuário cadastrado com sucesso!");
                  emit("usuarioCadastrado", novoUsuario);
               } else {
                  mensagem("Falha", "Erro", "Não foi possível cadastrar o usuário.");
               }
            } else {
               mensagem("Falha", "Erro", "As senhas não conferem.");
            }
         };

         const alternarModo = (paraCadastro: boolean): void => {
            emit("alterarModo", paraCadastro);
         };

         return({
            formCadastro,
            cadastrar,
            alternarModo
         });
      }
   });
</script>

<style scoped>
   label {
      color: white;
   }
</style>