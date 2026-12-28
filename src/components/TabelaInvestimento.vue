<template>
   <table>
      <thead>
         <tr>
            <th>Corretora</th>
            <th>Papel</th>
            <th>Tipo</th>
            <th>Moeda</th>
            <th>Qtd.</th>
            <th>Custo Médio</th>
            <th>Últ. Cotação</th>
            <th>Valor Local</th>
            <th>Taxa</th>
            <th>Valor R$</th>
         </tr>
      </thead>
      <tbody>
         <RegistroInvestimento
            :lista="lista"
            :idSelecionado="idSelecionado"
            @selecionar="selecionar"
            @editar="editar"
         />
      </tbody>
      <tfoot>
         <tr v-for="item in listaTotalAtivos" :key="item.nomeMoeda">
            <th colspan="9">Total dos Ativos ({{ item.nomeMoeda }}):</th>
            <th>{{ formatarNumero(item.total, 2) }}</th>
         </tr>
         <tr>
            <th colspan="9">Total em Ativos (R$):</th>
            <th>{{ formatarNumero(totalAtivosReal, 2) }}</th>
         </tr>
         <tr>
            <th colspan="9">Saldo em Caixa (R$):</th>
            <th>{{ formatarNumero(totalCaixaReal, 2) }}</th>
         </tr>
         <tr class="patrimonio">
            <th colspan="9">Patrimônio Total (R$):</th>
            <th>{{ formatarNumero(totalAtivosReal + totalCaixaReal, 2) }}</th>
         </tr>
      </tfoot>
   </table>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType } from "vue";
   import RegistroInvestimento, { IInvestimentoExibicao } from "./RegistroInvestimento.vue";
   import { arredondar, formatarNumero } from "../services/calculos.ts";

   interface ITotalPorMoeda {
      nomeMoeda: string;
      total: number;
   }

   export default defineComponent({
      name: "TabelaInvestimento",
      components: {
         RegistroInvestimento
      },
      props: {
         lista: {
            type: Array as PropType<IInvestimentoExibicao[]>,
            required: true
         },
         idSelecionado: {
            type: Number,
            default: 0
         },
         totalCaixaReal: {
            type: Number,
            default: 0
         }
      },
      emits: ["selecionar", "editar"],
      setup(props, { emit }) {
         const listaTotalAtivos = computed<ITotalPorMoeda[]>(() => {
            const agrupado: Record<string, number> = {};

            for (const item of props.lista) {
               const moeda = item.nomeMoeda || "-";
               if (moeda.toUpperCase().includes("BRL")) {
                  continue;
               }

               agrupado[moeda] = arredondar((agrupado[moeda] || 0) + (item.valorLocal || 0), 2);
            }

            return Object.entries(agrupado).map(([nomeMoeda, total]) => ({
               nomeMoeda,
               total
            }));
         });

         const totalAtivosReal = computed(() => {
            let soma = 0;
            for (const item of props.lista) {
               soma = arredondar(soma + (item.valorReal || 0), 2);
            }
            return soma;
         });

         const selecionar = (item: IInvestimentoExibicao): void => {
            emit("selecionar", item);
         };

         const editar = (item: IInvestimentoExibicao): void => {
            emit("editar", item);
         };

         return {
            totalAtivosReal,
            listaTotalAtivos,
            formatarNumero,
            selecionar,
            editar
         };
      }
   });
</script>

<style scoped>
   table {
      border-collapse: collapse;
      width: 95%;
      margin: 0 auto;
   }

   thead {
      background-color: #333;
      position: sticky;
      top: 38px;
      z-index: 11;
   }

   thead th {
      padding: 8px 12px;
      border-bottom: 1px solid #ddd;
      text-align: center;
      color: whitesmoke;
   }

   thead th:nth-of-type(n+5) {
      text-align: right;
   }

   tfoot {
      background-color: #333;
      position: sticky;
      bottom: 10px;
      z-index: 12;
   }

   tfoot th {
      padding: 6px 12px;
      border-top: 1px solid #555;
      text-align: right;
   }

   tfoot tr.patrimonio th {
      border-top: 1px solid #ddd;
      color: #ffd966;
   }
</style>
