<template>
      <div class="modal-overlay">
      <div class="modal-login-box shadow-lg">
         <div class="modal-cabecalho">
            <h5 class="mb-0">
               {{ modoCadastro ? "Cadastrar Usuário" : "Acesso ao Sistema" }}
            </h5>
         </div>

         <ModalLogin 
            v-if="!modoCadastro" 
            @alterar-modo="alternarModo"
            @abrir-seletor-backup="abrirSeletorBackup"
            @usuario-conectado="usuarioConectado"
            :bancoVazio="bancoVazio"
         />
         
         <ModalCadastro 
            v-else 
            @alterar-modo="alternarModo"
            @usuario-cadastrado="usuarioCadastrado"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, ref } from "vue";
   import ModalLogin from "./ModalLogin.vue";
   import ModalCadastro from "./ModalCadastro.vue";
   import { IUsuario } from "../interfaces/IUsuario.ts";

   export default defineComponent({
      name: "ModalInicio",
      props: {
         bancoVazio: {
            type: Boolean,
            default: false
         }
      },
      components: {
         ModalLogin,
         ModalCadastro
      },
      emits:["abrirSeletorBackup", "usuarioConectado"],
      setup(_, {emit}) {
         const modoCadastro = ref(false);
         const login = ref("");

         const alternarModo = (paraCadastro: boolean): void => {
            modoCadastro.value = paraCadastro;
         };

         const usuarioCadastrado = (novoUsuario: IUsuario) => {
            modoCadastro.value = false;
            login.value = novoUsuario.login;
         };

         const usuarioConectado = () => {
            emit("usuarioConectado");
         };

         const abrirSeletorBackup = () => {
            emit("abrirSeletorBackup");
         };

         return ({
            modoCadastro,
            usuarioCadastrado,
            usuarioConectado,
            alternarModo,
            abrirSeletorBackup
         });
      }
   });
</script>

<style scoped>
   .modal-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1050;
   }

   .modal-login-box {
      background-color: #2f2f2f;
      color: whitesmoke;
      border: 1px solid #494949;
      border-radius: 8px;
      width: 100%;
      max-width: 420px;
      padding: 1.5rem;
   }

   .modal-cabecalho {
      border-bottom: 1px solid #494949;
      padding-bottom: 0.75rem;
      margin-bottom: 1.25rem;
   }
</style>