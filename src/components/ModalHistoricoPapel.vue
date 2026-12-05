<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Acompanhamento do Papel — {{ nomePapel }} ({{ nomeCorretora }} / {{ nomeMoeda }})</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <div class="tabela-scroll">
            <table class="table table-dark table-striped table-sm align-middle mb-0">
               <thead>
                  <tr>
                     <th>Data</th>
                     <th class="text-end">Qtd.</th>
                     <th class="text-end">Vl. Mov.</th>
                     <th class="text-end">Qtd. Mov.</th>
                     <th v-if="!ehReal" class="text-end">Valor {{ nomeMoeda }}</th>
                     <th v-if="!ehReal" class="text-end">Vl. Un. {{ nomeMoeda }}</th>
                     <th v-if="!ehReal" class="text-end">Taxa</th>
                     <th class="text-end">Valor R$</th>
                     <th class="text-end">Vl. Un. R$</th>
                     <th class="text-end">Dif. R$</th>
                     <th class="text-end">%</th>
                  </tr>
               </thead>
               <tbody>
                  <tr v-if="linhas.length === 0">
                     <td :colspan="ehReal ? 8 : 11" class="text-center text-muted py-3">
                        Nenhuma cotação registrada. Use o botão "Atualizar cotações" para lançar em lote.
                     </td>
                  </tr>
                  <tr v-for="linha in linhas" :key="linha.id">
                     <td>{{ formatarDataBR(linha.data) }}</td>
                     <td class="text-end">{{ formatarNumero(linha.quantidade, 2) }}</td>
                     <td class="text-end">{{ linha.vlMov !== 0 ? formatarNumero(linha.vlMov, 2) : '-' }}</td>
                     <td class="text-end">{{ linha.qtdMov !== 0 ? formatarNumero(linha.qtdMov, 2) : '-' }}</td>
                     <td v-if="!ehReal" class="text-end">{{ formatarNumero(linha.valorAtualLocal, 2) }}</td>
                     <td v-if="!ehReal" class="text-end">{{ formatarNumero(linha.valorUnitarioLocal, 2) }}</td>
                     <td v-if="!ehReal" class="text-end">{{ formatarNumero(linha.taxa, 2) }}</td>
                     <td class="text-end">{{ formatarNumero(linha.valorAtual, 2) }}</td>
                     <td class="text-end">{{ formatarNumero(linha.valorUnitario, 2) }}</td>
                     <td class="text-end" :class="classeValor(linha.diferenca)">
                        {{ formatarNumero(linha.diferenca, 2) }}
                     </td>
                     <td class="text-end" :class="classeValor(linha.percentual)">
                        {{ formatarPercentual(linha.percentual) }}
                     </td>
                  </tr>
               </tbody>
            </table>
         </div>

         <div class="modal-rodape">
            <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
         </div>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType } from "vue";
   import { useStore } from "../store/index.ts";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import {
      arredondar,
      ehMoedaReal,
      formatarDataBR,
      formatarNumero,
      formatarPercentual,
      ordenarPorDataAsc
   } from "../services/calculos.ts";

   export default defineComponent({
      name: "ModalHistoricoPapel",
      props: {
         investimento: {
            type: Object as PropType<IInvestimento>,
            required: true
         }
      },
      emits: ["fechar"],
      setup(props, { emit }) {
         const store = useStore();

         const nomeCorretora = computed(() => {
            const c = store.state.corretora.corretoras.find((item) => item.id === props.investimento.idCorretora);
            return c ? c.nome : "-";
         });

         const nomePapel = computed(() => {
            const p = store.state.papel.papeis.find((item) => item.id === props.investimento.idPapel);
            return p ? p.nome : "-";
         });

         const nomeMoeda = computed(() => {
            const m = store.state.moeda.moedas.find((item) => item.id === props.investimento.idMoeda);
            return m ? m.nome : "Real";
         });

         const ehReal = computed(() => ehMoedaReal(nomeMoeda.value));

         const linhas = computed(() => {
            const historicos = ordenarPorDataAsc(
               (store.state.historicoPreco.historicoPrecos || []).filter(
                  (h) => h.idInvestimento === props.investimento.id
               )
            );
            const movimentos = (store.state.movimento.movimentos || []).filter(
               (m) => m.idInvestimento === props.investimento.id
            );

            return historicos.map((h, indice) => {
               const dataAnterior = indice > 0 ? historicos[indice - 1].data : '';
               let vlMov = 0;
               let qtdMov = 0;

               for (const mov of movimentos) {
                  const aposAnterior = dataAnterior === '' ? true : mov.data > dataAnterior;
                  if (aposAnterior && mov.data <= h.data) {
                     const sinal = mov.tipo === 'C' ? 1 : -1;
                     vlMov = arredondar(vlMov + mov.total * sinal, 2);
                     qtdMov = arredondar(qtdMov + mov.quantidade * sinal, 4);
                  }
               }

               return {
                  ...h,
                  vlMov,
                  qtdMov
               };
            });
         });

         const classeValor = (valor: number): string => {
            let classe = '';
            if (valor > 0) {
               classe = 'text-success fw-semibold';
            } else if (valor < 0) {
               classe = 'text-danger fw-semibold';
            }
            return classe;
         };

         const fechar = (): void => {
            emit("fechar");
         };

         return {
            nomeCorretora,
            nomePapel,
            nomeMoeda,
            ehReal,
            linhas,
            classeValor,
            formatarDataBR,
            formatarNumero,
            formatarPercentual,
            fechar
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
      width: 96%;
      max-width: 1040px;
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

   .tabela-scroll {
      max-height: 420px;
      overflow-y: auto;
      border: 1px solid #555;
      border-radius: 4px;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 16px;
   }
</style>
