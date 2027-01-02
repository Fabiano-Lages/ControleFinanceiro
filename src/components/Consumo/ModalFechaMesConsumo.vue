<template>
   <div class="modal-overlay" @keydown.esc="fechaFormulario">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Fechar o mês de {{concessionaria.nome}}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechaFormulario"></button>
         </div>
         <form @submit.prevent="salvarLeitura">
            <input type="hidden" id="id" v-model="formConsumo.id" />
            <div class="d-flex gap-5 justify-content-around">
               <div>
                  <label for="cs-data">Data:</label>
                  <input id="cs-data" type="date" class="form-control" v-model="data" required />
               </div>
               <div>
                  <label for="cs-leitura">Leitura:</label>
                  <input id="cs-leitura" type="number" class="form-control text-end" v-model="formConsumo.leitura" required />
               </div>         
               <div>
                  <label for="cs-valor-unitario">Valor unitário:</label>
                  <CampoDecimal 
                     id="cs-valor-unitario" 
                     v-model="formConsumo.valorUnitario" 
                     :n-casas="4"
                     required 
                  />
               </div>         
            </div>
            <div class="d-flex gap-5 mt-3 justify-content-around">
               <div>
                  <label for="cs-totalEstimado">Consumo total:</label>
                  <CampoDecimal 
                     id="cs-totalEstimado" 
                     v-model="formConsumo.totalEstimado" 
                     :disabled="true" 
                  />
               </div>         
               <div>
                  <label for="cs-desconto">(+) Desc. / (-) Adic. R$:</label>
                  <CampoDecimal 
                     id="cs-desconto" 
                     v-model="formConsumo.desconto" 
                  />
               </div>         
               <div>
                  <label for="cs-consumoTotal">Total R$:</label>
                  <CampoDecimal 
                     id="cs-consumoTotal" 
                     v-model="formConsumo.total" 
                     :disabled="true" 
                  />
               </div>         
            </div>
            <div class="d-flex gap-5 mt-3 align-items-center">
               <div>
                  <input id="cs-continua" type="checkbox" class="form-check-inline" v-model="continua" />
                  <label for="cs-data">Continua controle</label>
               </div>
               <div v-if="continua">
                  <label for="cs-leituraProximoMes">Próxima leitura:</label>
                  <input id="cs-leituraProximoMes" type="date" class="form-control" v-model="proxima" required />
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
   import { defineComponent, PropType, ref, onMounted, onBeforeUnmount, watch } from "vue";
   import { IConsumo } from "../../interfaces/IConsumo.ts";
   import { mensagem } from "../../services/funcoes.ts";
   import { diasEntreDatas, calculaValorUnitario } from '../../services/calculos.ts';
   import { IConcessionaria } from "../../interfaces/IConcessionaria.ts";
   import CampoDecimal from "../CampoDecimal.vue";

   export default defineComponent({
      name: "ModalFechaMesConsumo",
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
         CampoDecimal
      },
      emits: ['salvarLeitura', 'fechaFormulario'],
      setup(props, {emit}) {
         const formConsumo = ref({} as IConsumo);
         const proxima = ref("");
         const continua = ref(true);
         const data = ref("2026-12-26");

         Object.assign(formConsumo.value, props.registro);
         data.value = formConsumo.value.data.toISOString().split('T')[0];

         if(!formConsumo.value.desconto) {
            formConsumo.value.desconto = 0;
         }
         
         const dataFutura = new Date(formConsumo.value.data.getTime());
         dataFutura.setMonth(dataFutura.getMonth() + 1);
         proxima.value = dataFutura.toISOString().split('T')[0];

         const salvarLeitura = () => {
            if(formConsumo.value.data && formConsumo.value.leitura && (!continua.value || proxima.value)) {
               recalcularConsumoETotal(false);
               emit('salvarLeitura', {registro : formConsumo.value, novaData: proxima.value, continua});
            } else {
               mensagem('Atenção', 'Campos obrigatórios', 'Todos os campos são obrigatórios.');
            }
         };
         
         const recalcularTotal = () => {
            const totalBruto = (formConsumo.value.totalEstimado || 0) * (formConsumo.value.valorUnitario || 0);
            formConsumo.value.total = totalBruto - (formConsumo.value.desconto ?? 0);
         };

         const recalcularConsumoETotal = (atualizaValorUnitario : boolean) => {
            const leitura = Number(formConsumo.value.leitura) || 0;
            const inicio = Number(formConsumo.value.inicio) || 0;
            const minimo = Number(formConsumo.value.minimo) || 0;

            formConsumo.value.consumo = leitura - inicio;
            
            formConsumo.value.data = new Date(data.value + "T00:00:00");
            formConsumo.value.dias = diasEntreDatas(formConsumo.value.anterior, formConsumo.value.data);
            formConsumo.value.diasFaltante = diasEntreDatas(formConsumo.value.data, formConsumo.value.proxima);

            formConsumo.value.taxaDiaria = formConsumo.value.dias > 0
               ? formConsumo.value.consumo / formConsumo.value.dias
               : 0;

            formConsumo.value.consumoPrevisto = formConsumo.value.diasFaltante * formConsumo.value.taxaDiaria;
            if (formConsumo.value.consumoPrevisto + formConsumo.value.consumo < minimo) {
               formConsumo.value.consumoPrevisto = minimo - formConsumo.value.consumo;
            }

            formConsumo.value.totalEstimado = formConsumo.value.consumo + formConsumo.value.consumoPrevisto;

            if(atualizaValorUnitario) {
               formConsumo.value.valorUnitario = calculaValorUnitario(
                  formConsumo.value.totalEstimado,
                  props.concessionaria.regraDePreco
               );
            }

            recalcularTotal();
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

         // Ao alterar a Leitura: recalcula consumo total, valor unitário e total
         watch(
            () => formConsumo.value.leitura,
            () => recalcularConsumoETotal(true)
         );

         // Ao alterar o Valor unitário manualmente: mantém o valor digitado e recalcula consumo + total
         watch(
            () => formConsumo.value.valorUnitario,
            () => recalcularConsumoETotal(false)
         );

         // Ao alterar o Desconto/Adicional: recalcula SOMENTE o total
         watch(
            () => formConsumo.value.desconto,
            () => recalcularTotal()
         );

         return {
            formConsumo,
            proxima,
            salvarLeitura,
            fechaFormulario,
            data,
            continua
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

   .w-35 {
      width: 35%;
   }
</style>