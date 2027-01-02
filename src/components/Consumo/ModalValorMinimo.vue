<template>
   <div class="modal-overlay" @keydown.esc="fechaFormulario">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Registrar leitura de {{concessionaria.nome}}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechaFormulario"></button>
         </div>
         <form @submit.prevent="salvarValorMinimo">
            <input type="hidden" id="id" v-model="formConsumo.id" />
            <div class="d-flex justify-content-around">
               <div>
                  <label for="cs-minimo">Consumo mínimo:</label>
                  <input id="cs-minimo" type="number" class="form-control text-end" v-model="formConsumo.minimo" required />
               </div>         
            </div>
            <div class="modal-rodape">
               <button class="btn btn-primary" type="submit">Salvar</button>
               <button class="btn btn-secondary" type="button" @click="fechaFormulario">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, ref, onMounted, onBeforeUnmount } from "vue";
   import { IConsumo } from "../../interfaces/IConsumo.ts";
   import { calculaConsumo } from '../../services/calculos.ts';
   import { mensagem } from "../../services/funcoes.ts";
   import { IConcessionaria } from "../../interfaces/IConcessionaria.ts";

   export default defineComponent({
      name: "ModalValorMinimo",
      props: {
         concessionaria: {
            type: Object as PropType<IConcessionaria>,
            required: true
         },
         registro: {
            type: Object as PropType<IConsumo>,
            required: true
         }
      },
      emits: ['salvarValorMinimo', 'fechaFormulario'],
      setup(props, {emit}) {
         const formConsumo = ref({} as IConsumo);

         Object.assign(formConsumo.value, props.registro);

         const salvarValorMinimo = () => {
            if(formConsumo.value.minimo) {
               calculaConsumo(props.concessionaria, formConsumo.value);
               emit('salvarValorMinimo', formConsumo.value);
            } else {
               mensagem('Atenção', 'Campo obrigatório', 'O campo "Valor mínimo" é obrigatório.');
            }
         };

         const fechaFormulario = () => {
            emit('fechaFormulario');
         };
         
         const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
               event.preventDefault();
               salvarValorMinimo();
            } else if (event.key === "Escape") {
               event.preventDefault();
               fechaFormulario();
            }
         };

         onMounted(() => {
            window.addEventListener("keydown", onKeyDown);
         });

         onBeforeUnmount(() => {
            window.removeEventListener("keydown", onKeyDown);
         });

         return {
            formConsumo,
            salvarValorMinimo,
            fechaFormulario
         };
      }
   });
</script>

<style scoped>
   .modal-caixa {
      max-width: 680px;
   }

   .formulario {
      width: 40%;
      background: #444;
      padding: 10px 20px;
      min-width: 300px;
      border-radius: 5px;
   }

   .formulario p {
      text-align: end;
      margin-bottom: 0;
   }

   .formulario label {
      font-weight: bold;
      font-size: 14px;
   }

   .formulario button {
      margin-top: 10px;
      margin-right: 10px;
   }
</style>