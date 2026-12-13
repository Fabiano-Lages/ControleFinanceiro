<template>
   <form @submit.prevent="entrar">
      <div class="mb-3">
         <label for="login-email" class="form-label">Login:</label>
         <input
            id="login-login"
            type="text"
            class="form-control"
            v-model.trim="formLogin.login"
            placeholder="login"
            required
            autofocus
         />
      </div>

      <div class="mb-3">
         <label for="login-senha" class="form-label">Senha:</label>
         <input
            id="login-senha"
            type="password"
            class="form-control"
            v-model="formLogin.senha"
            placeholder="Digite sua senha"
            required
         />
      </div>

      <div class="d-grid mt-4">
         <button type="submit" class="btn btn-primary">
            Entrar
         </button>
      </div>

      <div class="text-center mt-3 pt-2 border-top border-secondary">
         <span class="text-light small">Ainda não possui conta? </span>
         <a
            href="#"
            class="link-info text-decoration-none fw-semibold small"
            @click.prevent="alternarModo(true)"
         >
            Cadastre-se aqui
         </a>
      </div>

      <div v-if="bancoVazio" class="mt-2">
         <a
            href="#"
            class="link-warning text-decoration-none fw-semibold small"
            @click.prevent="abrirSeletorBackup"
         >
            Restaurar backup JSON
         </a>
      </div>
   </form>
</template>

<script lang="ts">
   import { defineComponent, reactive, ref, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { mensagem } from "../services/funcoes.ts";
   import { acaoUsuario, acaoBanco } from "../store/actions.ts";
   import { IUsuario } from "../interfaces/IUsuario.ts";

   export default defineComponent({
      name: "ModalLogin",
      props: {
         login: String
      },
      emits: ["alterarModo", "abrirSeletorBackup", "usuarioConectado"], 
      setup(props, {emit}) {
         const store = useStore();
         const bancoVazio = ref(false);

         const formLogin = reactive({
            login: props.login,
            senha: ""
         });

         const verificarBancoVazio = async (): Promise<void> => {
            bancoVazio.value = await store.dispatch(acaoBanco.BANCO_VAZIO);
         };

         onMounted(() => {
            verificarBancoVazio();
         });

         const alternarModo = (paraCadastro: boolean): void => {
            emit("alterarModo", paraCadastro);
         };

         const entrar = async (): Promise<void> => {
            const sucesso = await store.dispatch(acaoUsuario.CONECTA, {
               login: formLogin.login,
               senha: formLogin.senha
            } as IUsuario);

            if (!sucesso) {
               mensagem("Falha", "Erro", "E-mail ou senha inválidos.");
            } else {
               emit("usuarioConectado");
            }
         };

         const abrirSeletorBackup = () => {
            emit("abrirSeletorBackup");
         };

         return {
            formLogin,
            alternarModo,
            entrar,
            abrirSeletorBackup,
            bancoVazio
         };
      }
   });
</script>

<style scoped>
</style>