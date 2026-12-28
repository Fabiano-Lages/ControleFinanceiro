<template>
   <div class="row g-3 mb-3 align-items-end">
      <div class="col-md-3">
         <label for="lote-data" class="form-label">Data de Referência:</label>
         <input id="lote-data" type="date" class="form-control text-center" v-model="dataRef" @change="mudaDataReferencia" required />
      </div>

      <div v-for="cot in cotacoesEditaveis" :key="cot.idMoeda" class="col-md-3">
         <label :for="`taxa-${cot.idMoeda}`" class="form-label">
            Cotação {{ cot.nomeMoeda }} (em R$):
         </label>
         <CampoDecimal
            :id="`taxa-${cot.idMoeda}`"
            :step="0.0001"
            :min="0.0001"
            :n-casas="cot.ehReal ? 0 : 4"
            v-model.number="cot.taxa"
            :disabled="cot.ehReal"
            required
         />
      </div>
      <div class="col-md-3">
         <button
            type="button"
            class="btn btn-success"
            title="Atualizar cotações online"
            @click="atualizarCotacoesOnline"
         >
            <span v-if="carregandoCotacoes" class="spinner-border spinner-border-sm"></span>
            <i v-else class="bi bi-arrow-clockwise"></i>
         </button>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType , ref} from "vue";
   import CampoDecimal from "./CampoDecimal.vue";
   import { ICotacaoEditavel } from "../interfaces/ICotacaoEditavel.ts";

   export default defineComponent({
      name: "ControleCotacoesLote",
      components: {
         CampoDecimal
      },
      props: {
         cotacoesEditaveis: {
            type: Array as PropType<ICotacaoEditavel[]>,
            required: true
         },
         dataReferencia: {
            type: String,
            required: true
         },
         carregandoCotacoes: {
            type: Boolean,
            required: true
         }
      },
      emits: ["atualizarCotacoesOnline", "update:dataReferencia"],
      setup(props, {emit}) {
         const dataRef = ref(props.dataReferencia);
         const atualizarCotacoesOnline = async () => {
            emit("atualizarCotacoesOnline");
         };

         const mudaDataReferencia = (evento: Event) => {
            const elemento = evento.target;
            if (elemento instanceof HTMLInputElement) {
               emit("update:dataReferencia", elemento.value);
            }
         };

         return {
            atualizarCotacoesOnline,
            mudaDataReferencia,
            dataRef
         };
      }
   });
</script>
