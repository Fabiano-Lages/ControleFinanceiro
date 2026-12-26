<template>
   <table class="mt-3" :role="concessionaria?.id.toString()">
      <thead>
         <tr>
            <th>Data</th>
            <th>Próxima</th>
            <th>Anterior</th>
            <th class="text-center">Dias</th>
            <th class="text-center">Início</th>
            <th class="text-center">Leitura</th>
            <th class="text-center">Mínimo</th>
            <th>Consumo</th>
            <th>Dias Faltantes</th>
            <th>Consumo Dia</th>
            <th>Previsto</th>
            <th>Total Estimado</th>
            <th>Valor Unitário</th>
            <th>Desconto</th>
            <th>Total</th>
         </tr>
      </thead>
      <tbody>
         <RegistroConsumo
            :lista="lista"
            :nomeConcessionaria="concessionaria?.nome ?? ''"
            :idSelecionado="idSelecionado"
            @selecionar="selecionarItem"
         />
      </tbody>
      <tfoot>
      </tfoot>
   </table>
</template>

<script lang="ts">
   import { defineComponent, PropType, computed } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IConsumo } from '../interfaces/IConsumo.ts';
   import RegistroConsumo from './RegistroConsumo.vue';
   import { useStore } from '../store/index.ts';

   export interface IConsumoExibicao extends IConsumo {
      nomeTipo: string;
   }

   export default defineComponent({
      name: "PainelConcessionaria",
      components: {
         RegistroConsumo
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
      setup(props, {emit}) {
         const store = useStore();

         const listaTipo = computed<IGenerico[]>(() => store.state.tipoConsumo.tipoConsumo);

         const lista = computed<IConsumoExibicao[]>(() => {
            const retorno : IConsumoExibicao[] = [];
            const origem = store.state.consumo.consumos.filter(it => it.idConcessionaria === (props.concessionaria ? props.concessionaria.id : 0));

            origem.forEach(it => {
               const nomeTipo = listaTipo.value.find(tp => tp.id == it.idTipo)?.nome;
               retorno.push({ ...it, nomeTipo: nomeTipo ?? "" });
            });
            return(retorno);
         });

         const selecionarItem = (item : IConsumoExibicao) => {
            const consumo : IConsumo = item;
            emit("selecionarItem", consumo);
         };

         return({
            lista,
            selecionarItem
         });
      }
   });
</script>

<style scoped>
   table {
      border-collapse: collapse;
      width: 98%;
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
</style>