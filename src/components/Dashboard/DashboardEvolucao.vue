<template>
   <div>
      <h4 class="subtitulo">Evolução por Data de Fechamento (Lotes)</h4>
      <div class="tabela-bloco">
         <table class="table table-dark table-striped table-sm align-middle mb-0">
            <thead>
               <tr>
                  <th>Data</th>
                  <th class="text-end">Total Ativos (R$)</th>
                  <th class="text-end">Dif. Período (R$)</th>
                  <th class="text-end">% Período</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="evolucaoDatas.length === 0">
                  <td colspan="4" class="text-center text-muted py-3">
                     Nenhuma atualização em lote registrada ainda.
                  </td>
               </tr>
               <tr v-for="ev in evolucaoDatas" :key="ev.data">
                  <td>{{ formatarDataBR(ev.data) }}</td>
                  <td class="text-end fw-semibold">{{ formatarNumero(ev.totalAtivos, 2) }}</td>
                  <td class="text-end" :class="ev.diferenca >= 0 ? 'text-success' : 'text-danger'">
                     {{ formatarNumero(ev.diferenca, 2) }}
                  </td>
                  <td class="text-end" :class="ev.percentual >= 0 ? 'text-success' : 'text-danger'">
                     {{ formatarPercentual(ev.percentual) }}
                  </td>
               </tr>
            </tbody>
         </table>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType } from 'vue';
   import { formatarDataBR, formatarNumero, formatarPercentual } from '../../services/calculos.ts';
   import { IEvolucao } from '../../interfaces/IEvolucao.ts';

   export default defineComponent({
      name: "DashboardEvolucao",
      props: {
         evolucaoDatas: {
            type: Array as PropType<IEvolucao[]>,
            required: true
         }
      },
      setup() {
         return({
            formatarDataBR,
            formatarNumero,
            formatarPercentual
         });
      }
   });
</script>

<style scoped>
   .subtitulo {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 8px;
   }
</style>