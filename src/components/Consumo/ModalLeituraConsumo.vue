<template>
   <div class="modal-overlay" @keydown.esc="fechaFormulario">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Registrar leitura de {{concessionaria.nome}}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechaFormulario"></button>
         </div>
         <form @submit.prevent="salvarLeitura">
            <input type="hidden" id="id" v-model="formConsumo.id" />
            <div class="d-flex justify-content-around">
               <div>
                  <label for="cs-data">Data:</label>
                  <input id="cs-data" type="date" class="form-control" v-model="data" required />
               </div>
               <div>
                  <label for="cs-leitura">Leitura:</label>
                  <input id="cs-leitura" type="number" class="form-control text-end" v-model="formConsumo.leitura" required />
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
   import { mensagem } from "../../services/funcoes.ts";
   import { diasEntreDatas, calculaValorUnitario } from '../../services/calculos.ts';
   import { IConcessionaria } from "../../interfaces/IConcessionaria.ts";

   export default defineComponent({
      name: "ModalLeituraConsumo",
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
      components: {
      },
      emits: ['salvarLeitura', 'fechaFormulario'],
      setup(props, {emit}) {
         const formConsumo = ref({} as IConsumo);
         const data = ref("");

         Object.assign(formConsumo.value, props.registro);
         data.value = formConsumo.value.data.toISOString().split('T')[0];

         const salvarLeitura = () => {
            if(data.value && formConsumo.value.leitura) {
               formConsumo.value.data = new Date(data.value + "T00:00:00");
               formConsumo.value.consumo = formConsumo.value.leitura - formConsumo.value.inicio;

               formConsumo.value.dias = diasEntreDatas(formConsumo.value.anterior, formConsumo.value.data);
               formConsumo.value.diasFaltante = diasEntreDatas(formConsumo.value.data, formConsumo.value.proxima);

               formConsumo.value.taxaDiaria = formConsumo.value.consumo / formConsumo.value.dias;
               formConsumo.value.consumoPrevisto = formConsumo.value.diasFaltante * formConsumo.value.taxaDiaria;
               if(formConsumo.value.consumoPrevisto + formConsumo.value.consumo < formConsumo.value.minimo) {
                  formConsumo.value.consumoPrevisto = formConsumo.value.minimo - formConsumo.value.consumo;
               }

               formConsumo.value.totalEstimado = formConsumo.value.consumo + formConsumo.value.consumoPrevisto;
               formConsumo.value.valorUnitario = calculaValorUnitario(formConsumo.value.totalEstimado, props.concessionaria.regraDePreco);

               formConsumo.value.total = formConsumo.value.totalEstimado * formConsumo.value.valorUnitario - (formConsumo.value.desconto ?? 0);

               emit('salvarLeitura', formConsumo.value);
            } else {
               mensagem('Atenção', 'Campos obrigatórios', 'Todos os campos são obrigatórios.');
            }
         };

         const fechaFormulario = () => {
            emit('fechaFormulario');
         };
         
         const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
               event.preventDefault();
               salvarLeitura();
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
            data,
            salvarLeitura,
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