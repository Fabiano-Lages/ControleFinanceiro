<template>
   <main>
      <CabecalhoSite 
         @abrir-seletor-backup = "abrirSeletorBackup"
         @abrir-trocar-senha="exibirModalSenha = true"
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
      />

      <ModalRestaurarBanco
         v-if="exibirModalRestaurar"
         @fechar="exibirModalRestaurar = false"
         @restaurado="reccaregaBanco"
      />
   </main>
</template>

<script lang="ts">
   import { defineComponent, computed, ref } from "vue";
   import { useStore } from "./store/index.ts";
   import CabecalhoSite from "./components/CabecalhoSite.vue";
   import MenuSite from "./components/MenuSite.vue";
   import NotificacoesApp from './components/NotificacoesApp.vue';
   import ModalInicio from "./components/ModalInicio.vue";
   import ModalRestaurarBanco from "./components/ModalRestaurarBanco.vue";
   import ModalTrocarSenha from "./components/ModalTrocarSenha.vue";

   export default defineComponent({
      name: "App",
      components: {
         CabecalhoSite,
         MenuSite,
         NotificacoesApp,
         ModalInicio,
         ModalRestaurarBanco,
         ModalTrocarSenha
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const exibirModalRestaurar = ref(false);
         const exibirModalSenha = ref(false);

         const abrirSeletorBackup = () => {
            exibirModalRestaurar.value = true;
         };

         const usuarioConectado = () => {
         };

         const reccaregaBanco = () => {

         };

         return({
            usuario,
            abrirSeletorBackup,
            reccaregaBanco,
            usuarioConectado,
            exibirModalRestaurar,
            exibirModalSenha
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
      width: 90%;
      overflow-y: auto;
   }
</style>
