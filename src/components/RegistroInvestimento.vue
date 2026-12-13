<template>
   <tr v-if="lista.length === 0">
      <td colspan="9" class="vazio">Nenhum investimento cadastrado para os filtros selecionados.</td>
   </tr>
   <tr
      v-for="item in lista"
      :key="item.id"
      :class="{ selecionado: item.id === idSelecionado }"
      @click="selecionar(item)"
      @dblclick="editar(item)"
   >
      <td>{{ item.nomeCorretora }}</td>
      <td>{{ item.nomePapel }}</td>
      <td>{{ item.nomeTipo }}</td>
      <td>{{ item.nomeMoeda }}</td>
      <td class="num">{{ formatarNumero(item.quantidade, 2) }}</td>
      <td class="num">{{ formatarNumero(item.custoMedio, 2) }}</td>
      <td class="num">{{ formatarNumero(item.valorUnitarioLocal, 2) }}</td>
      <td class="num">{{ formatarNumero(item.valorLocal, 2) }}</td>
      <td class="num">{{ formatarNumero(item.taxa, 2) }}</td>
      <td class="num fw-semibold">{{ formatarNumero(item.valorReal, 2) }}</td>
   </tr>
</template>

<script lang="ts">
   import { defineComponent, PropType } from "vue";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import { formatarNumero } from "../services/calculos.ts";

   export interface IInvestimentoExibicao extends IInvestimento {
      nomeCorretora: string;
      nomePapel: string;
      nomeTipo: string;
      nomeMoeda: string;
   }

   export default defineComponent({
      name: "RegistroInvestimento",
      props: {
         lista: {
            type: Array as PropType<IInvestimentoExibicao[]>,
            required: true
         },
         idSelecionado: {
            type: Number,
            default: 0
         }
      },
      emits: ["selecionar", "editar"],
      setup(_props, { emit }) {
         const selecionar = (item: IInvestimentoExibicao): void => {
            emit("selecionar", item);
         };

         const editar = (item: IInvestimentoExibicao): void => {
            emit("editar", item);
         };

         return {
            formatarNumero,
            selecionar,
            editar
         };
      }
   });
</script>

<style scoped>
   tr {
      background-color: #777;
      color: #eee;
   }

   tr:nth-of-type(even) {
      background-color: #aaa;
      color: #000;
   }

   tr:hover {
      background-color: rgb(62, 70, 143);
      color: #eee;
      cursor: pointer;
   }

   tr.selecionado {
      background-color: rgb(172, 106, 25);
      color: #eee;
   }

   td {
      padding: 5px 12px;
      text-align: center;
   }

   td.num {
      text-align: right;
   }

   td.vazio {
      padding: 18px;
      text-align: center;
      color: #ddd;
      background-color: #444;
   }

   @media screen and (max-width:1024px) {
      td {
         font-size: 9pt;
      }
   }
</style>
