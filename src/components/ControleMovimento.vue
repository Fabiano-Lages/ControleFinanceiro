<template>
   <div class="grupo-botoes">
      <button
         type="button"
         class="btn btn-success"
         title="Adicionar movimentação"
         :disabled="!possuiSelecao"
         @click="emitir('novaMovimentacao')"
      >
         <i class="bi bi-cart-plus"></i>
      </button>
      <button
         type="button"
         class="btn btn-warning"
         title="Listar Movimentações"
         :disabled="!possuiSelecao"
         @click="emitir('listarMovimentos')"
      >
         <i class="bi bi-list-columns"></i>
      </button>
      <button
         type="button"
         class="btn btn-info"
         title="Listar cotações"
         :disabled="!possuiSelecao"
         @click="emitir('listarCotacoes')"
      >
         <i class="bi bi-currency-exchange"></i>
      </button>
      <button
         type="button"
         class="btn btn-primary"
         title="Atualizar cotações em lote"
         :disabled="!possuiInvestimentos"
         @click="emitir('atualizarLote')"
      >
         <i class="bi bi-arrow-clockwise"></i>
      </button>
      <button
         type="button"
         class="btn btn-outline-info"
         title="Desdobramento (Split)"
         :disabled="!possuiSelecao || !controlePorCota"
         @click="emitir('desdobramento')"
      >
         <i class="bi bi-arrows-expand"></i>
      </button>
      <button
         type="button"
         class="btn btn-outline-warning"
         title="Grupamento (Inplit)"
         :disabled="!possuiSelecao || !controlePorCota"
         @click="emitir('grupamento')"
      >
         <i class="bi bi-arrows-collapse"></i>
      </button>
   </div>
</template>

<script lang="ts">
   import { defineComponent } from "vue";

   export default defineComponent({
      name: "ControleMovimento",
      props: {
         possuiSelecao: {
            type: Boolean,
            default: false
         },
         possuiInvestimentos: {
            type: Boolean,
            default: false
         },
         controlePorCota: {
            type: Boolean,
            default: false
         }
      },
      emits: ["novaMovimentacao", "listarMovimentos", "listarCotacoes", "atualizarLote", "desdobramento", "grupamento"],
      setup(_props, { emit }) {
         const emitir = (evento: "novaMovimentacao" | "listarMovimentos" | "listarCotacoes" | "atualizarLote" | "desdobramento" | "grupamento"): void => {
            emit(evento);
         };

         return {
            emitir
         };
      }
   });
</script>

<style scoped>
   .grupo-botoes {
      min-width: 170px;
      display: flex;
      gap: 4px;
   }
</style>
