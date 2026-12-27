<template>
   <main>
      <CabecalhoSite 
         @abrir-seletor-backup = "abrirSeletorBackup"
         @abrir-trocar-senha="exibirModalSenha = true"
         @abrir-configurar="exibirModalChave = true"
      />
      <div class="main">
         <MenuSite />
         <section class="body">
            <router-view v-if="usuario" />
         </section>
         <NotificacoesApp />
      </div>

      <ModalTrocarSenha
         v-if="exibirModalSenha && usuario"
         :usuario="usuario"
         @fechar="exibirModalSenha = false"
      />

      <ModalInicio 
         v-if="!usuario" 
         @abrir-seletor-backup = "abrirSeletorBackup"
         @usuario-conectado="usuarioConectado"
         :bancoVazio="bancoVazio"
      />

      <ModalRestaurarBanco
         v-if="exibirModalRestaurar"
         @fechar="exibirModalRestaurar = false"
         @restaurado="reccaregaBanco"
      />

      <ModalChave
         v-if="exibirModalChave"
         @fechar="exibirModalChave = false"
      />
   </main>
</template>

<script lang="ts">
   import { defineComponent, computed, ref, onMounted } from "vue";
   import { useStore } from "./store/index.ts";
   import CabecalhoSite from "./components/CabecalhoSite.vue";
   import MenuSite from "./components/MenuSite.vue";
   import NotificacoesApp from './components/NotificacoesApp.vue';
   import ModalInicio from "./components/ModalInicio.vue";
   import ModalRestaurarBanco from "./components/ModalRestaurarBanco.vue";
   import ModalTrocarSenha from "./components/ModalTrocarSenha.vue";
   import ModalChave from "./components/ModalChave.vue";
   import { banco } from './services/banco.ts';
   import { acaoBanco } from './store/actions.ts';

   export default defineComponent({
      name: "App",
      components: {
         CabecalhoSite,
         MenuSite,
         NotificacoesApp,
         ModalInicio,
         ModalRestaurarBanco,
         ModalTrocarSenha,
         ModalChave
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const exibirModalRestaurar = ref(false);
         const exibirModalSenha = ref(false);
         const exibirModalChave = ref(false);
         const bancoVazio = ref(false);

         const verificarBancoVazio = async (): Promise<void> => {
            bancoVazio.value = await store.dispatch(acaoBanco.BANCO_VAZIO);
         };

         onMounted(() => {
            verificarBancoVazio();
         });

         const abrirSeletorBackup = () => {
            exibirModalRestaurar.value = true;
         };

         const usuarioConectado = () => {
         };

         const reccaregaBanco = async () => {
            try {
               await banco.iniciaBanco();
               bancoVazio.value = false;
            } catch(error) {
               console.error('Erro ao inicializar o banco de dados:', error);
            }
         };

         return({
            usuario,
            abrirSeletorBackup,
            reccaregaBanco,
            usuarioConectado,
            exibirModalRestaurar,
            exibirModalSenha,
            exibirModalChave,
            bancoVazio
         });
      }
   });
</script>

<style scoped>
   main {
      height: 100%;
   }

   .main {
      display: flex;
      flex-direction: row;
      height: 95%;
   }

   section {
      background-color: #555;
      color: whitesmoke;
      width: 100%;
      overflow-y: auto;
   }
</style>
