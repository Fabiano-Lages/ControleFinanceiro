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

         <div class="aviso-privacidade small mt-3 p-3 rounded-2">
            <div class="mb-2">
               <i class="bi bi-shield-lock-fill text-success me-1"></i>
               <strong class="text-white">Privacidade local:</strong>
               <span class="texto-aviso">
                  todos os seus dados financeiros ficam salvos exclusivamente no seu navegador (IndexedDB).
                  A <strong class="text-white">FTLSofts</strong> não coleta, não armazena e não tem acesso
                  às suas informações nem a quem utiliza o sistema.
               </span>
            </div>
            <div class="d-flex align-items-start gap-2 pt-2 border-top border-secondary border-opacity-50 texto-alerta">
               <i class="bi bi-exclamation-triangle-fill mt-1"></i>
               <span>
                  Faça backups em JSON regularmente — limpar o cache ou os dados do navegador apaga os registros.
               </span>
            </div>
         </div>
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
   .aviso-privacidade {
      background-color: #2b2d30;
      border: 1px solid #4e5058;
      line-height: 1.45;
      max-width: 450px;
   }

   .texto-aviso {
      color: #d8dee9;
   }

   .texto-alerta {
      color: #ffd166;
   }
</style>