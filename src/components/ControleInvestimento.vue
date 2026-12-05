<template>
   <div class="grupo-botoes">
      <button type="button" class="btn btn-primary" title="Adicionar Investimento" @click="adicionar">
         <i class="bi bi-plus-lg"></i>
      </button>
      <button
         type="button"
         class="btn btn-secondary"
         title="Editar Investimento"
         :disabled="!possuiSelecao"
         @click="editar"
      >
         <i class="bi bi-pen"></i>
      </button>
      <button
         type="button"
         class="btn btn-danger"
         title="Remover Investimento"
         :disabled="!possuiSelecao"
         @click="remover"
      >
         <i class="bi bi-trash"></i>
      </button>
   </div>
</template>

<script lang="ts">
   import { defineComponent } from "vue";

   export default defineComponent({
      name: "ControleInvestimento",
      props: {
         possuiSelecao: {
            type: Boolean,
            default: false
         }
      },
      emits: ["adicionar", "editar", "remover"],
      setup(_props, { emit }) {
         const adicionar = (): void => {
            emit("adicionar");
         };

         const editar = (): void => {
            emit("editar");
         };

         const remover = (): void => {
            emit("remover");
         };

         return {
            adicionar,
            editar,
            remover
         };
      }
   });
</script>

<style scoped>
   .grupo-botoes {
      min-width: 130px;
      display: flex;
      gap: 4px;
   }
</style>
