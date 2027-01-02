<template>
   <div class="cards-resumo mb-4">
      <div class="card-metrica">
         <span class="rotulo">Patrimônio Total</span>
         <strong class="valor text-warning">R$ {{ formatarNumero(patrimonioTotal, 2) }}</strong>
      </div>
      <div class="card-metrica">
         <span class="rotulo">Total em Ativos</span>
         <strong class="valor">R$ {{ formatarNumero(totalAtivosReal, 2) }}</strong>
      </div>
      <div class="card-metrica">
         <span class="rotulo">Saldo em Caixa</span>
         <strong class="valor text-info">R$ {{ formatarNumero(totalCaixaReal, 2) }}</strong>
      </div>
      <div class="card-metrica">
         <span class="rotulo">Corretoras / Ativos</span>
         <strong class="valor">{{ resumoCorretoras.length }} / {{ investimentosAtivos.length }}</strong>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, computed, PropType } from 'vue';
   import { formatarNumero } from '../../services/calculos.ts';
   import { IInvestimento } from '../../interfaces/IInvestimento.ts';


   export default defineComponent({
      name: "DashboardScore",
      props: {
         investimentos: {
            type: Array as PropType<IInvestimento[]>,
            required: true
         },
         patrimonioTotal: {
            type: Number,
            required: true
         },
         resumoCorretoras: {
            type: Array as PropType<object[]>,
            required: true
         },
         totalAtivosReal: {
            type: Number,
            required: true
         },
         totalCaixaReal: {
            type: Number,
            required: true
         }
      },
      setup(props) {
         const investimentosAtivos = computed(() => props.investimentos.filter((i) => i.quantidade > 0));

         return({
            formatarNumero,
            investimentosAtivos
         });
      }
   });
</script>

<style coped>
   .cards-resumo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-top: 12px;
   }

   .card-metrica {
      background-color: #333;
      border: 1px solid #666;
      border-radius: 8px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
   }

   .card-metrica .rotulo {
      font-size: 0.85rem;
      color: #ccc;
   }

   .card-metrica .valor {
      font-size: 1.35rem;
   }
</style>