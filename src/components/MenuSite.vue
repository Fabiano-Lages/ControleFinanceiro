<template>
   <aside class="sidebar" :class="{reduzido : reduzido}">
      <div class="d-flex botoes flex-wrap">
         <button v-if="!reduzido" type="button" class="btn esconde" @click="reduzido = true"><i class="bi bi-arrow-bar-left" ></i></button>
         <button v-else type="button" class="btn exibeMenu" @click="reduzido = false"><i class="bi bi-arrow-bar-right"></i></button>
         <div class="w-100">
            <button v-if="reduzido" type="button" class="btn abreMenu" @click="exibeMenu = !exibeMenu"><i class="bi bi-list"></i></button>
         </div>
      </div>
      <ul v-if="usuario" :class="{show: exibeMenu}" @mouseleave="exibeMenu = false">
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/">DashBoard</router-link></li>
         <li><a href="#" @click.prevent="subMenuListas = !subMenuListas;">Listas<i class="ms-2 bi" :class="subMenuListas ? 'bi bi-caret-down-fill' : 'bi bi-caret-right-fill'"></i></a>
            <ul :class="{escondido: !subMenuListas}">
               <li><a href="#" @click.prevent="subMenuConsumo = !subMenuConsumo;">Consumo<i class="ms-2 bi" :class="subMenuConsumo ? 'bi bi-caret-down-fill' : 'bi bi-caret-right-fill'"></i></a>
                  <ul :class="{escondido: !subMenuConsumo}">
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/concessionaria">Concessionaria</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/tipoconsumo">Tipo consumo</router-link></li>
                  </ul>
               </li>
               <li><a href="#" @click.prevent="subMenuInvestimento = !subMenuInvestimento;">Invvestimento<i class="ms-2 bi" :class="subMenuInvestimento ? 'bi bi-caret-down-fill' : 'bi bi-caret-right-fill'"></i></a>
                  <ul :class="{escondido: !subMenuInvestimento}">
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/corretora">Corretora</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/moeda">Moeda</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/papel">Papel</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/tipoinvestimento">Tipo de Investimento</router-link></li>
                  </ul>
               </li>
               <li><a href="#" @click.prevent="subMenuOrcamento = !subMenuOrcamento;">Orçamento<i class="ms-2 bi" :class="subMenuOrcamento ? 'bi bi-caret-down-fill' : 'bi bi-caret-right-fill'"></i></a>
                  <ul :class="{escondido: !subMenuOrcamento}">
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/bandeira">Bandeira</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/cartao">Cartão</router-link></li>
                     <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/fornecedor">Fornecedor</router-link></li>
                  </ul>
               </li>
            </ul>
         </li>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/investimentos">Investimentos</router-link></li>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/consumo">Consumo</router-link></li>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/fatura">Fatura</router-link></li>
         <li class="nav-item"><router-link class="nav-link" aria-current="page" to="/orcamento">Orçamento</router-link></li>
      </ul>
   </aside>
</template>

<script lang="ts">
   import { defineComponent, computed, ref } from "vue";
   import { useStore } from "../store/index.ts";

   export default defineComponent({
      name: "MenuSite",
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const reduzido = ref(false);
         const exibeMenu = ref(false);
         const subMenuListas = ref(false);
         const subMenuConsumo = ref(false);
         const subMenuInvestimento = ref(false);
         const subMenuOrcamento = ref(false);

         return({
            usuario,
            reduzido,
            exibeMenu,
            subMenuListas,
            subMenuConsumo,
            subMenuInvestimento,
            subMenuOrcamento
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
      transition: width 0.4s ease;
   }

   aside.reduzido {
      width: 50px;
   }

   aside ul {
      list-style: none;
      padding: 0;
      margin: 0 0 0 20px;
   }

   ul.escondido {
      display: none;
   }

   aside.reduzido>ul {
      position: absolute;
      background-color: #242424;
      z-index: 500;
      padding: 15px;
      border-radius: 15px;
      display: none;
      transition: display 0.8s ease;
   }

   aside.reduzido>ul.show {
      display: block;
   }

   li {
      color: lightgray;
      cursor: default;
   }

   li>a {
      color: white;
      text-wrap: nowrap;
      text-decoration: none;
   }

   li>a:hover {
      color: yellow;
   }

   div.botoes {
      justify-content: end;
      margin-right: -40px;
      
   }

   div.botoes button {
      border: solid 1px whitesmoke;
      color: white;
      opacity: .2;
      transition: opacity 0.4s ease;
   }

   
   div.botoes button:hover {
      opacity: 1;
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
