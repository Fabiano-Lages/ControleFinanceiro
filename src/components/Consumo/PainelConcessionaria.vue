<template>
   <div class="container-fluid">
      <TabelaConsumo
         :concessionaria="concessionaria"
      />
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType } from 'vue';
   import { IGenerico } from '../../interfaces/IGenerico.ts';
   import TabelaConsumo from './TabelaConsumo.vue';

   export default defineComponent({
      name: "PainelConcessionaria",
      components: {
         TabelaConsumo
      },
      props: {
         concessionaria: {
            type: Object as PropType<IGenerico>,
            requiored: true
         },
         idSelecionado: {
            type: Number,
            default: 0
         }
      },
      setup() {

         return({
         });
      }
   });
</script>

<style scoped>
   div {
      display: none;
   }
   
   div.active {
      display: block;
   }
</style>