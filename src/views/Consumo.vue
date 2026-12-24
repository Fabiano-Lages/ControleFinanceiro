<template>
   <div class="principal">
      <header>
         <TituloListas valor="Consumo" />
      </header>
      <ul class="nav nav-tabs">
         <li class="nav-item" 
            v-for="concessionaria in listaConcessionaria" 
            :key="concessionaria.id" 
            @click="selecionaAba(concessionaria)"
         >
            <a class="nav-link" :class="idAbaSelecionado == concessionaria.id ? 'active' : ''" aria-current="page" href="#">{{ concessionaria.nome }}</a>
         </li>
      </ul>

      <div class="trabalho">
         <PainelConcessionaria
            v-for="concessionaria in listaConcessionaria" 
            :key="concessionaria.id" 
            :concessionaria="concessionaria"
            :class="idAbaSelecionado == concessionaria.id ? 'active' : ''"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted, ref } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoConsumo,
      acaoConcessionaria,
      acaoTipoConsumo
   } from "../store/actions.ts";
   import {
      formatarNumero,
   } from "../services/calculos.ts";
   import { mensagem } from "../services/funcoes.ts";
   import TituloListas from "../components/TituloListas.vue";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import PainelConcessionaria from "../components/PainelConcessionaria.vue";

   export default defineComponent({
      name: "Consumo",
      components: {
         TituloListas,
         PainelConcessionaria
      },
      setup() {
         const store = useStore();
         const idAbaSelecionado = ref(0);
         const listaConcessionaria = computed(() => store.state.concessionaria.concessionarias);

         const carregarDados = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoConcessionaria.LISTA),
                  store.dispatch(acaoTipoConsumo.LISTA),
                  store.dispatch(acaoConsumo.LISTA)
               ]);

               if(listaConcessionaria.value.length) {
                  idAbaSelecionado.value = listaConcessionaria.value[0].id;
               }
            } catch (error) {
               console.error("Erro ao carregar controle de consumo:", error);
               mensagem("Falha", "Erro ao carregar", "Não foi possível carregar os dados de consumo.");
            }
         };

         if(!listaConcessionaria.value || !listaConcessionaria.value.length) {
            onMounted(() => {
               carregarDados();
            });
         } else {
            idAbaSelecionado.value = listaConcessionaria.value[0].id;
         }

         const selecionaAba = (concessionaria : IGenerico) => {
            idAbaSelecionado.value = concessionaria.id;
         };

         return {
            idAbaSelecionado,
            selecionaAba,
            formatarNumero,
            listaConcessionaria
         };
      }
   });
</script>

<style scoped>
   div.trabalho>div {
      display: none;
   }
   
   div.trabalho>div.active {
      display: block;
   }
</style>
