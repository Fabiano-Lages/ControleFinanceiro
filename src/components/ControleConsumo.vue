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
         <button v-if="exibeBotao" type="button" class="btn btn-success" title="Iniciar o controle" @click="iniciaControle"><i class="bi bi-star-fill"></i></button>
         <button v-if="ultimoSelecionado" type="button" class="btn btn-danger" title="Excluir o controle" :disabled="registroSelecionado == null"><i class="bi bi-trash-fill"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-info" title="Editar o controle" :disabled="registroSelecionado == null"><i class="bi bi-pen-fill"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-warning" title="Marcar leitura" @click="marcaLeitura"><i class="bi bi-clock"></i></button>
         <button v-if="exibeBotao" type="button" class="btn btn-secondary" title="Fechar o mês" @click="fechaMes"><i class="bi bi-door-closed-fill"></i></button>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, ref, watch } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IConcessionariaIniciada } from '../views/Consumo.vue';
   import { IConsumo } from '../interfaces/IConsumo.ts';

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
         naoIniciado: {
            type: Array as PropType<IConcessionariaIniciada[]>,
            defalt: true
         },
         registroSelecionado: {
            type: Object as PropType<IConsumo>,
            default: null
         }
      },
      emits: ["selecionaAba", "iniciaControle", "marcaLeitura", "fechaMes"],
      setup(props, {emit}) {
         const exibeBotao = ref(false);
         const selecionaAba = (concessionaria: IGenerico) => {
            emit("selecionaAba", concessionaria);
         };

         const iniciaControle = () => {
            emit("iniciaControle");
         };

         const marcaLeitura = () => {
            emit("marcaLeitura");
         };

         const fechaMes = () => {
            emit("fechaMes");
         };

         exibeBotao.value = props.naoIniciado?.find(it => it.idConcessionaria == props.idAbaSelecionado)?.iniciada ?? false;

         watch(
            () => props.idAbaSelecionado,
            (novoValor) => {
               const item : IConcessionariaIniciada | undefined = props.naoIniciado?.find(it => it.idConcessionaria == novoValor) ?? undefined;
               exibeBotao.value = !(item?.iniciada ?? false);
            }
         );

         return({
            selecionaAba,
            iniciaControle,
            marcaLeitura,
            fechaMes,
            exibeBotao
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