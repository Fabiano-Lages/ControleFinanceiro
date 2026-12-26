<template>
   <div class="container-fluid">
      <TabelaConsumo
         :concessionaria="concessionaria"
         :idSelecionado="idSelecionado"
         @selecionarItem="selecionarItem"
      />
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IConsumo } from '../interfaces/IConsumo.ts';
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
      emits:["selecionarItem"],
      setup(_, {emit}) {

         const selecionarItem = (item : IConsumo) => {
            emit("selecionarItem", item);
         };

         return({
            selecionarItem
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