<template>
   <header>
      <router-link class="aLogo" aria-current="page" to="/"><img src="/img/logo.png" alt="logo" class="logo vue" /></router-link>
      <h1>Controle Financeiro</h1>
      <MenuControle
         :usuario="usuario"
         @abrir-seletor-backup="abrirSeletorBackup"
         @abrir-trocar-senha="abrirTrocarSenha"
         @abrir-configurar="abrirConfigurar"
      />
   </header>
</template>

<script lang="ts">
   import { defineComponent, computed } from "vue";
   import { useStore } from "../store/index.ts";
   import MenuControle from "./MenuControle.vue";

   export default defineComponent({
      name: "CabecalhoSite",
      components: {
         MenuControle
      },
      emits: ["abrirSeletorBackup", "abrirTrocarSenha", "abrirConfigurar"],
      setup(_, {emit}) {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);

         const abrirSeletorBackup = () => {
            emit("abrirSeletorBackup");
         };

         const abrirTrocarSenha = () => {
            emit("abrirTrocarSenha");
         };

         const abrirConfigurar = () => {
            emit("abrirConfigurar");
         };

         return({
            usuario,
            abrirSeletorBackup,
            abrirTrocarSenha,
            abrirConfigurar
         });
      }
   });
</script>

<style scoped>
   header {
      height: 5%;
      min-height: 50px;
      background-color: #242424;
      color: white;
      display: flex;
      justify-content: space-between;
   }

   a {
      width: 10%;
   }

   h1 {
      font-size: 18pt;
      margin-top: 10px;
      width: 80%;
   }

   div {
      font-size: 12pt;
      width: 10%;
      min-width: 230px;
      text-align: center;
   }

   .aLogo {
      text-align: center;
   }

   .logo {
      height: 80px;
      will-change: filter;
      transition: filter 300ms;
   }

   .logo:hover {
      filter: drop-shadow(0 0 2em #646cffaa);
   }

   .logo.vue:hover {
      filter: drop-shadow(0 0 2em #42b883aa);
   }
   
   @media screen and (max-width: 1024px) {
      .logo {
         height: 60px;
      }
   }
</style>