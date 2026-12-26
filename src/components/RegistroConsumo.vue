<template>
   <tr v-if="lista.length === 0">
      <td colspan="15" class="vazio">Nenhum consumo encontrado para {{ nomeConcessionaria }}.</td>
   </tr>
   <tr
      v-for="item in lista"
      :key="item.id"
      :class="{ selecionado: item.id === idSelecionado }"
      :role="item.nomeTipo"
      @click="selecionar(item)"
      @dblclick="editar(item)"
   >
      <td>{{ formatarDataBR(item.data.toISOString()) }}</td>
      <td>{{ formatarDataBR(item.proxima.toISOString()) }}</td>
      <td>{{ formatarDataBR(item.anterior.toISOString()) }}</td>
      <td class="num text-center">{{ item.dias }}</td>
      <td class="num text-center">{{ item.inicio }}</td>
      <td class="num text-center">{{ item.leitura }}</td>
      <td class="num text-center">{{ item.minimo }}</td>
      <td class="num text-end">{{ item.consumo }}</td>
      <td class="num text-center">{{ item.diasFaltante }}</td>
      <td class="num text-end">{{ formatarNumero(item.consumo, 4) }}</td>
      <td class="num text-end">{{ formatarNumero(item.consumoPrevisto, 4) }}</td>
      <td class="num text-end">{{ formatarNumero(item.totalEstimado, 4) }}</td>
      <th class="num text-end">{{ formatarNumero(item.valorUnitario, 4) }}</th>
      <th class="num text-end">{{ formatarNumero(item.desconto, 2) }}</th>
      <th class="num text-end">{{ formatarNumero(item.total, 2) }}</th>
   </tr>
</template>

<script lang="ts">
   import { defineComponent, PropType } from "vue";
   import { IConsumoExibicao } from "./TabelaConsumo.vue";
   import { formatarNumero, formatarDataBR } from "../services/calculos.ts";

   export default defineComponent({
      name: "RegistroConsumo",
      props: {
         lista: {
            type: Object as PropType<IConsumoExibicao[]>,
            required: true
         },
         nomeConcessionaria: {
            type: String,
            required: true
         },
         idSelecionado: {
            type: Number,
            default: 0
         }
      },
      emits: ["selecionar", "editar"],
      setup(_props, { emit }) {
         const selecionar = (item: IConsumoExibicao): void => {
            emit("selecionar", item);
         };

         const editar = (item: IConsumoExibicao): void => {
            emit("editar", item);
         };

         return {
            formatarNumero,
            formatarDataBR,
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