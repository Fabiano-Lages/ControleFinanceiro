<template>
   <div>
      <h4 class="subtitulo">Resumo por Corretora / Banco</h4>
      <div class="tabela-bloco mb-4">
         <table class="table table-dark table-striped table-sm align-middle mb-0">
            <thead>
               <tr>
                  <th>Corretora / Banco</th>
                  <th>Detalhamento por Tipo</th>
                  <th class="text-end">Saldo Caixa (R$)</th>
                  <th class="text-end">Ativos (R$)</th>
                  <th class="text-end">Total (R$)</th>
                  <th class="text-end">% Portfólio</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="resumoCorretoras.length === 0">
                  <td colspan="6" class="text-center text-muted py-3">
                     Nenhuma corretora com ativos ou saldo cadastrado.
                  </td>
               </tr>
               <tr v-for="corr in resumoCorretoras" :key="corr.idCorretora">
                  <td class="fw-semibold">{{ corr.nome }}</td>
                  <td>
                     <span
                        v-for="tp in corr.tipos"
                        :key="tp.nome"
                        class="badge bg-secondary me-1 mb-1"
                     >
                        {{ tp.nome }}: {{ formatarNumero(tp.valor, 2) }}
                     </span>
                     <span v-if="corr.tipos.length === 0" class="text-muted">Somente saldo</span>
                  </td>
                  <td class="text-end">{{ formatarNumero(corr.saldoCaixaReal, 2) }}</td>
                  <td class="text-end">{{ formatarNumero(corr.totalAtivosReal, 2) }}</td>
                  <td class="text-end fw-semibold text-warning">{{ formatarNumero(corr.totalGeralReal, 2) }}</td>
                  <td class="text-end">{{ formatarPercentual(corr.percentualPortfolio) }}</td>
               </tr>
            </tbody>
         </table>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType } from 'vue';
   import { formatarNumero, formatarPercentual } from '../../services/calculos.ts';
   import { IResumoCorretora } from "../../interfaces/IResumoCorretora.ts";

   export default defineComponent({
      name:"DashboardResumoCorretoras",
      props: {
         resumoCorretoras: {
            type: Array as PropType<IResumoCorretora[]>,
            required: true
         }
      },
      setup() {
         return({
            formatarNumero,
            formatarPercentual,
         });
      }
   });
</script>

<style scoped>
   .tabela-bloco {
      border: 1px solid #666;
      border-radius: 6px;
      overflow: hidden;
   }

   .subtitulo {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 8px;
   }
</style>