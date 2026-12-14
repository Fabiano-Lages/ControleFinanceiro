<template>
   <div class="caixa-saldos w-50 d-flex flwx-row">
      <div class="w-13">
         <span class="caixa-titulo"><i class="bi bi-wallet2"></i> Caixa:</span>
      </div>
      <div class="saldos w-85 d-flex gap-1">
         <span v-if="saldosExibicao.length === 0" class="caixa-vazio">
            Sem lançamentos em caixa
         </span>
         <span v-for="s in saldosExibicao" :key="s.chave" class="badge bg-dark border border-secondary px-2 py-1">
            {{ s.nomeCorretora }} ({{ s.nomeMoeda }}):
            <strong class="ms-2" :class="s.saldo >= 0 ? 'text-success' : 'text-danger'">
               {{ formatarNumero(s.saldo, 2) }}
            </strong>
            <span v-if="s.nomeMoeda !== 'BRL - Real'" class="ms-2">( R$ {{ formatarNumero(s.saldoReal, 2)}} )</span>
         </span>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType } from 'vue';
   import { formatarNumero } from '../services/calculos.ts';
   import { IItemSaldo } from '../interfaces/IItemSaldo.ts';

   export default defineComponent({
      name: "ListaSaldos",
      props: {
         saldosExibicao: {
            type: Array as PropType<IItemSaldo[]>,
            required: true
         }
      },
      setup() {
         return({
            formatarNumero
         });
      }
   });
</script>

<style scoped>
   .w-13 {
      width: 13%;
   }

   .w-85 {
      width: 85%;
   }

   .saldos {
      flex-wrap: wrap;;
   }
</style>