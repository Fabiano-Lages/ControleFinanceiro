<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Fatura — {{ nomeCartao }}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <form @submit.prevent="salvar">
            <div class="row g-2 mb-3">
               <div class="col-6">
                  <label for="fat-venc" class="form-label">Vencimento:</label>
                  <input id="fat-venc" type="date" class="form-control" v-model="form.vencimento" required />
               </div>
               <div class="col-6">
                  <label for="fat-dtpag" class="form-label">Data Pagamento:</label>
                  <input id="fat-dtpag" type="date" class="form-control" v-model="form.dataPagamento" />
               </div>
            </div>

            <div class="row g-2 mb-3">
               <div class="col-4">
                  <label for="fat-val" class="form-label">Valor Fatura:</label>
                  <input id="fat-val" type="number" step="0.01" class="form-control" v-model.number="form.valor" required />
               </div>
               <div class="col-4">
                  <label for="fat-pago" class="form-label">Valor Pago:</label>
                  <input id="fat-pago" type="number" step="0.01" class="form-control" v-model.number="form.valorPago" />
               </div>
               <div class="col-4">
                  <label for="fat-multa" class="form-label">Multa / Juros:</label>
                  <input id="fat-multa" type="number" step="0.01" class="form-control" v-model.number="form.multa" />
               </div>
            </div>

            <div class="form-check mb-3">
               <input id="fat-quitada" type="checkbox" class="form-check-input" v-model="form.pago" />
               <label for="fat-quitada" class="form-check-label">Fatura Paga</label>
            </div>

            <div class="modal-rodape">
               <button type="submit" class="btn btn-primary">Salvar</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType, reactive } from "vue";
   import { useStore } from "../../store/index.ts";
   import { IFaturaCartao } from "../../interfaces/IFaturaCartao.ts";
   import { arredondar, obterDataHoje } from "../../services/calculos.ts";

   export default defineComponent({
      name: "ModalFaturaCartao",
      props: {
         fatura: {
            type: Object as PropType<IFaturaCartao>,
            required: true
         }
      },
      emits: ["fechar", "salvar"],
      setup(props, { emit }) {
         const store = useStore();

         const nomeCartao = computed(() => {
            const c = (store.state.cartao?.cartoes || []).find((item) => item.id === props.fatura.idCartao);
            return c ? c.nome : "Cartão";
         });

         const form = reactive({
            vencimento: props.fatura.vencimento,
            dataPagamento: props.fatura.dataPagamento || obterDataHoje(),
            valor: props.fatura.valor,
            valorPago: props.fatura.valorPago || props.fatura.valor,
            multa: props.fatura.multa || 0,
            pago: props.fatura.pago
         });

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = (): void => {
            const atualizada: IFaturaCartao = {
               ...props.fatura,
               vencimento: form.vencimento,
               dataPagamento: form.pago ? form.dataPagamento : "",
               valor: arredondar(form.valor, 2),
               valorPago: form.pago ? arredondar(form.valorPago, 2) : 0,
               multa: arredondar(form.multa, 2),
               pago: form.pago
            };
            emit("salvar", atualizada);
         };

         return {
            nomeCartao,
            form,
            fechar,
            salvar
         };
      }
   });
</script>

<style scoped>
   .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1050;
   }

   .modal-caixa {
      background: #333;
      color: #f5f5f5;
      border: 1px solid #555;
      border-radius: 8px;
      padding: 20px 24px;
      width: 95%;
      max-width: 480px;
   }

   .modal-cabecalho {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      border-bottom: 1px solid #555;
      padding-bottom: 8px;
   }

   .modal-cabecalho h3 {
      margin: 0;
      font-size: 1.2rem;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
   }
</style>
