<template>
   <div class="modal-overlay">
      <div class="modal-login-box shadow-lg">
         <div class="modal-cabecalho">
            <h3 class="mb-0">
               {{ modoCadastro ? "Cadastrar Usuário" : "Acesso ao Sistema" }}
            </h3>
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
   .modal-login-box {
      background: #444;
      padding: 30px;
      border-radius: 15px;
   }

   h3 {
      color: white;
   }
</style>