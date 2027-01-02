<template>
   <div class="listagem">
      <p
         v-for="generico in lista"
         :key="generico.id"
         :id="`cor-${generico.id}`"
         @click="selecionaRegistro(generico.id)"
         @dblclick="editarItem"
         :class="(registroSelecionado.id == generico.id) ? 'selecionado' : ''"
      >{{ generico.nome }}</p>
   </div>
</template>

<script lang="ts">
   import {defineComponent, PropType} from "vue";
   import { IGenerico } from "../../interfaces/IGenerico.ts";

   export default defineComponent({
      name: "RegistroGenerico",
      props: {
         lista: {
            type: Array as PropType<Array<IGenerico>>,
            required: true
         },
         registroSelecionado: {
            type: Object as PropType<IGenerico>,
            required: true
         }
      },
      emits: ['selecionado', 'editarItem', 'criarItem'],
      setup(props, {emit}) {
         const selecionaRegistro = (id: number) => {
            const item = props.lista.find((item) => item.id === id) || {} as IGenerico;
            if(item) {
               emit('selecionado', item);
            }
         };

         const editarItem = () => {
            window.getSelection()?.removeAllRanges();
            emit('editarItem', props.registroSelecionado);
         };

         const criarItem = () => {
            emit('criarItem');
         };

         return {
            selecionaRegistro,
            editarItem,
            criarItem
         };
      }
   });
</script>

<style scoped>
   .listagem {
      width: 40%;
      min-width: 250px;
      margin-left: 20px;
      background: #444;
      padding: 10px 20px;
      min-height: 300px;
      border-radius: 5px;
      overflow-y: auto;
   }

   .listagem p {
      color: #fff;
      font-size: 1.2em;
      margin: 0;
      cursor: pointer;
      padding: 0 15px;
   }

   .listagem p.selecionado {
      background-color: #555;
      color: #fff;
   }

   .listagem p:hover {
      background-color: #666;
   }

   @media screen and (max-width: 1024px) {
      .listagem p {
         font-size: .9em;
      }
   }
</style>
