<template>
   <main>
      <CabecalhoSite 
         @abrir-seletor-backup = "abrirSeletorBackup"
      />
      <div class="main">
         <MenuSite />
         <section class="body">
            <router-view />
         </section>
         <NotificacoesApp />
      </div>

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

   export default defineComponent({
      name: "App",
      components: {
         CabecalhoSite,
         MenuSite,
         NotificacoesApp,
         ModalInicio,
         ModalRestaurarBanco
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const exibirModalRestaurar = ref(false);

         const abrirSeletorBackup = () => {
            exibirModalRestaurar.value = true;
         };

         const usuarioConectado = () => {
            console.log(store.state.login.usuario);
            console.log(usuario.value);
         };

         const reccaregaBanco = () => {

         };

         return({
            usuario,
            abrirSeletorBackup,
            reccaregaBanco,
            usuarioConectado,
            exibirModalRestaurar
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
