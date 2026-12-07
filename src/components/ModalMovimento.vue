<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Nova Movimentação</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <div class="info-ativo mb-3">
            <div><strong>Corretora:</strong> {{ nomeCorretora }}</div>
            <div><strong>Papel:</strong> {{ papel?.nome }} ({{ nomeMoeda }})</div>
            <div><strong>Cotas atuais:</strong> {{ formatarNumero(investimento.quantidade, 4) }}</div>
            <div><strong>Caixa disponível ({{ nomeMoeda }}):</strong> {{ formatarNumero(saldoCaixaAtual, 2) }}</div>
         </div>

         <form @submit.prevent="salvar">
            <div class="row g-2 mb-3">
               <div class="col-6">
                  <label for="mov-tipo" class="form-label">Operação:</label>
                  <select id="mov-tipo" class="form-select" v-model="form.tipo" required>
                     <option value="C">Compra</option>
                     <option value="V">Venda</option>
                  </select>
               </div>
               <div class="col-6">
                  <label for="mov-data" class="form-label">Data:</label>
                  <input id="mov-data" type="date" class="form-control" v-model="form.data" required />
               </div>
            </div>

            <div class="row g-2 mb-3">
               <div class="col-4">
                  <label for="mov-qtd" class="form-label" v-if="tipoInvestimento?.controlePorCota">Quantidade:</label>
                  <CampoDecimal
                     id="mov-qtd"
                     :step="0.000001"
                     :min="0.000001"
                     :nCasas="6"
                     v-model.number="form.quantidade"
                     @update:modelValue="recalcularTotal"
                     v-if="tipoInvestimento?.controlePorCota"
                     :required="tipoInvestimento?.controlePorCota"
                  />
               </div>
               <div class="col-4">
                  <label for="mov-valor" v-if="tipoInvestimento?.controlePorCota" class="form-label">Valor Unit.:</label>
                  <label for="mov-valor" v-else class="form-label">Valor:</label>
                  <CampoDecimal
                     id="mov-valor"
                     :step="0.0001"
                     :min="0.0001"
                     :nCasas="4"
                     v-model.number="form.valor"
                     @update:modelValue="recalcularTotal"
                     required
                  />
               </div>
               <div class="col-4">
                  <label for="mov-total" class="form-label">Total:</label>
                  <CampoDecimal 
                     id="mov-total"
                     :step="0.01"
                     :min="0.01"
                     v-model.number="form.total" 
                     @update:modelValue="recalcularUnitario" 
                     required
                  />
               </div>
            </div>

            <div class="dica mb-2">
               Para Renda Fixa sem cotas, informe quantidade <strong>1</strong> e o valor aplicado/resgatado.
            </div>

            <div
               class="alert py-2 px-3 mb-3"
               :class="saldoPosOperacao < 0 ? 'alert-warning' : 'alert-secondary'"
            >
               Saldo em caixa previsto após operação:
               <strong>{{ formatarNumero(saldoPosOperacao, 2) }} ({{ nomeMoeda }})</strong>
            </div>

            <div class="modal-rodape">
               <button type="submit" class="btn btn-success">Registrar</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType, reactive } from "vue";
   import { useStore } from "../store/index.ts";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import { TipoMovimento } from "../interfaces/IMovimento.ts";
   import { arredondar, formatarNumero, obterDataHoje } from "../services/calculos.ts";
   import { mensagem } from "../services/funcoes.ts";
   import { acaoMovimento } from "../store/actions.ts";
   import CampoDecimal from "./CampoDecimal.vue";

   export default defineComponent({
      name: "ModalMovimento",
      props: {
         investimento: {
            type: Object as PropType<IInvestimento>,
            required: true
         }
      },
      components: {
         CampoDecimal
      },
      emits: ["fechar", "salvo"],
      setup(props, { emit }) {
         const store = useStore();

         const nomeCorretora = computed(() => {
            const item = store.state.corretora.corretoras.find((c) => c.id === props.investimento.idCorretora);
            return item ? item.nome : "-";
         });

         const papel = computed(() => {
            const item = store.state.papel.papeis.find((p) => p.id === props.investimento.idPapel);
            return item ? item : null;
         });

         const tipoInvestimento = computed(() => {
            const item = store.state.tipoInvestimento.tipoInvestimentos.find((p) => 
            {
               let retorno = null;
               if(papel.value && p.id === papel.value.idTipoInvestimento) {
                  retorno = p;
               }
               return(retorno);
            });
            return item;
         });

         const nomeMoeda = computed(() => {
            const item = store.state.moeda.moedas.find((m) => m.id === props.investimento.idMoeda);
            return item ? item.nome : "-";
         });

         const saldoCaixaAtual = computed(() => {
            const lancamentos = store.state.saldoCorretora.lancamentos || [];
            let soma = 0;
            for (const l of lancamentos) {
               if (l.idCorretora === props.investimento.idCorretora && l.idMoeda === props.investimento.idMoeda) {
                  soma = arredondar(soma + l.valor, 2);
               }
            }
            return soma;
         });

         const form = reactive({
            tipo: 'C' as TipoMovimento,
            data: obterDataHoje(),
            quantidade: 1,
            valor: props.investimento.valorUnitarioLocal > 0 && tipoInvestimento.value?.controlePorCota ? props.investimento.valorUnitarioLocal : 0,
            total: props.investimento.valorUnitarioLocal > 0 && tipoInvestimento.value?.controlePorCota ? arredondar(props.investimento.valorUnitarioLocal, 2) : 0
         });

         const saldoPosOperacao = computed(() => {
            const delta = form.tipo === 'C' ? -(form.total || 0) : (form.total || 0);
            return arredondar(saldoCaixaAtual.value + delta, 2);
         });

         const recalcularTotal = (): void => {
            form.total = arredondar((form.quantidade || 0) * (form.valor || 0), 2);
         };

         const recalcularUnitario = (): void => {
            if (form.quantidade > 0) {
               form.valor = arredondar((form.total || 0) / form.quantidade, 4);
            }
         };

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = async (): Promise<void> => {
            if (!form.data || form.quantidade <= 0 || form.valor <= 0 || form.total <= 0) {
               mensagem("Atenção", "Dados inválidos", "Preencha data, quantidade, valor unitário e total maiores que zero.");
            } else {
               const hora = 'Z' + (new Date()).toTimeString();
               const resultado = await store.dispatch(acaoMovimento.ADICIONA, {
                  movimento: {
                     idInvestimento: props.investimento.id,
                     data: form.data + hora,
                     tipo: form.tipo,
                     quantidade: arredondar(form.quantidade, 6),
                     valor: arredondar(form.valor, 4),
                     total: arredondar(form.total, 2)
                  },
                  nomePapel: papel.value?.nome
               });

               if (resultado.sucesso) {
                  mensagem("Sucesso", "Movimentação registrada", "Posição e saldo da corretora atualizados.");
                  emit("salvo");
               } else if (resultado.bloqueado) {
                  mensagem("Atenção", "Operação bloqueada", resultado.mensagem || "Saldo de cotas insuficiente.");
               } else {
                  mensagem("Falha", "Erro na movimentação", resultado.mensagem || "Não foi possível registrar a movimentação.");
               }
            }
         };

         return {
            nomeCorretora,
            papel,
            nomeMoeda,
            saldoCaixaAtual,
            saldoPosOperacao,
            tipoInvestimento,
            form,
            formatarNumero,
            recalcularTotal,
            recalcularUnitario,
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
      max-width: 520px;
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
      font-size: 1.25rem;
   }

   .info-ativo {
      background: #242424;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 0.9rem;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px 12px;
   }

   .dica {
      font-size: 0.82rem;
      color: #ccc;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
   }

   input[type=number] {
      text-align: right;
   }
</style>
