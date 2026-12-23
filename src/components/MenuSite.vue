<template>
   <aside class="sidebar">
      <ul v-if="usuario">
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/">DashBoard</router-link></li>
         <li>Listas</li>
            <ul>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/corretora">Corretora</router-link></li>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/moeda">Moeda</router-link></li>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/papel">Papel</router-link></li>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/tipoinvestimento">Tipo de Investimento</router-link></li>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/concessionaria">Concessionaria</router-link></li>
               <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/tipoconsumo">Tipo consumo</router-link></li>
            </ul>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/investimentos">Investimentos</router-link></li>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/consumo">Consumo</router-link></li>
      </ul>
   </aside>
</template>

<script lang="ts">
   import { defineComponent, computed } from "vue";
   import { useStore } from "../store/index.ts";

   export default defineComponent({
      name: "MenuSite",
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);

         return({
            usuario
         });
      }
   });
</script>

<style scoped>
   aside {
      height: 100%;
      width: 255px;
      background-color: #242424;
      color: #ffffff;
      padding-left: 1em;
      padding-top: 50px;
      padding-right: 50px;
   }

   aside ul {
      list-style: none;
      padding: 0;
      margin: 0 0 0 20px;
   }

   li {
      color: lightgray;
      cursor: default;
   }

   li>a {
      color: white;
      text-wrap: nowrap;
   }

   li>a:hover {
      color: yellow;
   }

   @media screen and (max-width: 1024px) {
      aside {
         padding-top: 20px;
         padding-right: 20px;
      }

      li {
         font-size: 12px;
      }
   }
</style>
