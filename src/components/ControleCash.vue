<template>
   <div class="caixa-acoes w-50 justify-content-end">
      <button 
         v-for="opt in opcoes" 
         :key="opt.nome"
         type="button" 
         class="btn btn-sm"
         :class="`btn-outline-${opt.tipo}`"
         @click="abrirCaixa(opt.nome as AbaSaldoCorretora)"
      >
         <i :class="`bi ${opt.icone}`"></i> {{ opt.nome }}
      </button>
   </div>
</template>

<script lang="ts">
   import { defineComponent } from 'vue';
   import { ABAS_SALDO_CORRETORA, AbaSaldoCorretora, IBotaoCash } from '../interfaces/ISaldoCorretora.ts';

   export default defineComponent({
      name: "ControleCash",
      emits: ["abrirCaixa"],
      setup(_, {emit}) {
         const opcoes : IBotaoCash[] = [];
         ABAS_SALDO_CORRETORA.forEach((str, i) => {
            let aux = {nome: str, tipo: "", icone: ""};
            switch(i) {
               case 0:
                  aux.tipo = "success";
                  aux.icone = "bi-piggy-bank";
                  break;
               case 1:
                  aux.tipo = "info";
                  aux.icone = "bi-cash-stack";
                  break;
               case 2:
                  aux.tipo = "light";
                  aux.icone = "bi-arrow-left-right";
                  break;
               case 3:
                  aux.tipo = "warning";
                  aux.icone = "bi-journal-text";
                  break;
            }
            opcoes.push(aux);
         });

         const abrirCaixa = (aba: AbaSaldoCorretora): void => {
            emit("abrirCaixa", aba);
         };

         return({
            abrirCaixa,
            opcoes
         });
      }
   });
</script>

<style scoped>
</style>