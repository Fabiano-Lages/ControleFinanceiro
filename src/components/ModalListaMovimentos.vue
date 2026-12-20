<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Movimentações — {{ nomePapel }} ({{ nomeCorretora }})</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
               <span class="me-3"><strong>Qtd. Atual:</strong> {{ formatarNumero(investimento.quantidade, 4) }}</span>
               <span class="me-3"><strong>Custo Médio:</strong> {{ formatarNumero(investimento.custoMedio, 4) }}</span>
               <span><strong>Valor Investido:</strong> {{ formatarNumero(investimento.valorInvestido, 2) }} ({{ nomeMoeda }})</span>
            </div>
            <button type="button" class="btn btn-sm btn-success" @click="emitNova">
               <i class="bi bi-cart-plus"></i> Nova
            </button>
         </div>

         <div class="tabela-scroll">
            <table class="table table-dark table-striped table-sm align-middle mb-0">
               <thead>
                  <tr>
                     <th>Data</th>
                     <th>Operação</th>
                     <th class="text-end">Quantidade</th>
                     <th class="text-end">Vl. Unitário</th>
                     <th class="text-end">Total ({{ nomeMoeda }})</th>
                     <th class="text-center">Ações</th>
                  </tr>
               </thead>
               <tbody>
                  <tr v-if="listaMovimentos.length === 0">
                     <td colspan="6" class="text-center text-muted py-3">Nenhuma movimentação registrada.</td>
                  </tr>
                  <tr v-for="mov in listaMovimentos" :key="mov.id">
                     <td>{{ formatarDataBR(mov.data) }}</td>
                     <td>
                        <span
                           class="badge"
                           :class="mov.tipo === 'C' ? 'bg-success' : (mov.tipo === 'V' ? 'bg-danger' : (mov.tipo === 'D' ? 'bg-info text-dark' : 'bg-secondary'))"
                        >
                           {{ mov.tipo === 'C' ? 'Compra' : (mov.tipo === 'V' ? 'Venda' : (mov.tipo === 'D' ? 'Desdobramento' : 'Grupamento')) }}
                        </span>
                     </td>
                     <td class="text-end">{{ formatarNumero(mov.quantidade, 4) }}</td>
                     <td class="text-end">{{ formatarNumero(mov.valor, 4) }}</td>
                     <td class="text-end">{{ formatarNumero(mov.total, 2) }}</td>
                     <td class="text-center">
                        <button
                           type="button"
                           class="btn btn-sm btn-outline-danger"
                           title="Excluir movimentação"
                           @click="excluir(mov)"
                        >
                           <i class="bi bi-trash"></i>
                        </button>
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
   import { IMovimento } from "../interfaces/IMovimento.ts";
   import { formatarDataBR, formatarNumero } from "../services/calculos.ts";
   import { acaoMovimento } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ModalListaMovimentos",
      props: {
         investimento: {
            type: Object as PropType<IInvestimento>,
            required: true
         }
      },
      emits: ["fechar", "novaMovimentacao"],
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
            return m ? m.nome : "-";
         });

         const listaMovimentos = computed(() => {
            const todos = store.state.movimento.movimentos || [];
            const filtrados = todos.filter((m) => m.idInvestimento === props.investimento.id);
            return [...filtrados].reverse();
         });

         const fechar = (): void => {
            emit("fechar");
         };

         const emitNova = (): void => {
            emit("novaMovimentacao");
         };

         const excluir = async (mov: IMovimento): Promise<void> => {
            if (window.confirm("Deseja realmente excluir esta movimentação? O saldo da corretora e a posição serão recalculados.")) {
               const resultado = await store.dispatch(acaoMovimento.EXCLUI, mov);
               if (resultado.sucesso) {
                  mensagem("Sucesso", "Movimentação excluída", "Posição e saldo recalculados.");
               } else if (resultado.bloqueado) {
                  mensagem("Atenção", "Exclusão bloqueada", resultado.mensagem || "Operação dependente.");
               } else {
                  mensagem("Falha", "Erro ao excluir", resultado.mensagem || "Erro ao excluir movimentação.");
               }
            }
         };

         return {
            nomeCorretora,
            nomePapel,
            nomeMoeda,
            listaMovimentos,
            formatarDataBR,
            formatarNumero,
            fechar,
            emitNova,
            excluir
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
      max-width: 780px;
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
      max-height: 360px;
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
