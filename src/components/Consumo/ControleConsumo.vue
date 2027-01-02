<template>
   <div>
      <ul class="nav nav-tabs">
            <li class="nav-item" 
               v-for="concessionaria in lista" 
               :key="concessionaria.id" 
               @click="selecionaAba(concessionaria)"
            >
               <a class="nav-link" :class="idAbaSelecionado == concessionaria.id ? 'active' : ''" aria-current="page" href="#">{{ concessionaria.nome }}</a>
            </li>
      </ul>
      <div class="botoes position-absolute">
         <button v-if="!exibeBotao" type="button" class="btn btn-success" title="Iniciar o controle" @click="iniciaControle"><i class="bi bi-star-fill"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-secondary" title="Alterar valor mínimo" :disabled="registroSelecionado == null" @click="valorMinimo"><i class="bi bi-align-bottom"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-danger" title="Excluir o controle" :disabled="registroSelecionado == null" @click="excluirControle"><i class="bi bi-trash-fill"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-info" title="Editar o controle" :disabled="registroSelecionado == null" @click="editarControle"><i class="bi bi-pen-fill"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-warning" title="Marcar leitura" @click="marcaLeitura"><i class="bi bi-clock"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-success" title="Fechar o mês" @click="fechaMes"><i class="bi bi-door-closed-fill"></i></button>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, computed } from 'vue';
   import { IGenerico } from '../../interfaces/IGenerico.ts';
   import { IConcessionariaIniciada } from '../../views/Consumo.vue';
   import { IConsumo } from '../../interfaces/IConsumo.ts';

   export default defineComponent({
      name: "ControleConsumo",
      props: {
         lista: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         idAbaSelecionado: {
            type: Number,
            required: true
         },
         ultimoSelecionado: {
            type: Boolean,
            defalt: false
         },
         iniciado: {
            type: Array as PropType<IConcessionariaIniciada[]>,
            defalt: true
         },
         registroSelecionado: {
            type: Object as PropType<IConsumo>,
            default: null
         }
      },
      emits: ["selecionaAba", "iniciaControle", "editarControle", "excluirControle", "marcaLeitura", "fechaMes", "valorMinimo"],
      setup(props, {emit}) {
         const selecionaAba = (concessionaria: IGenerico) => {
            emit("selecionaAba", concessionaria);
         };

         const iniciaControle = () => {
            emit("iniciaControle");
         };

         const editarControle = () => {
            emit("editarControle");
         };

         const excluirControle = () => {
            emit("excluirControle");
         };

         const marcaLeitura = () => {
            emit("marcaLeitura");
         };

         const fechaMes = () => {
            emit("fechaMes");
         };

         const valorMinimo = () => {
            emit("valorMinimo");
         };

         const exibeBotao = computed(() => {
            const item = props.iniciado?.find(
               (it) => it.idConcessionaria == props.idAbaSelecionado
            );
            return item?.valor ?? false;
         });

         return({
            selecionaAba,
            iniciaControle,
            editarControle,
            excluirControle,
            marcaLeitura,
            fechaMes,
            exibeBotao,
            valorMinimo
         });
      }
   });
</script>

<style scoped>
   div.botoes {
      margin-top: -43px;
      right: 2%;
   }

   a.nav-link {
      color: white;
   }
</style>