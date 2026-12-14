<template>
   <div>
      <div class="row g-2 mb-2">
         <div class="col-md-4">
            <select class="form-select form-select-sm" v-model.number="filtroCorretora">
               <option :value="0">Todas as corretoras</option>
               <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
            </select>
         </div>
         <div class="col-md-4">
            <select class="form-select form-select-sm" v-model.number="filtroMoeda">
               <option :value="0">Todas as moedas</option>
               <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
            </select>
         </div>
      </div>
      <div class="tabela-scroll">
         <table class="table table-dark table-striped table-sm align-middle mb-0">
            <thead>
               <tr>
                  <th>Data</th>
                  <th>Corretora</th>
                  <th>Moeda</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th class="text-end">Valor</th>
                  <th class="text-center">Ações</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="lancamentosFiltrados.length === 0">
                  <td colspan="7" class="text-center text-muted py-3">Nenhum lançamento de caixa registrado.</td>
               </tr>
               <tr v-for="l in lancamentosFiltrados" :key="l.id">
                  <td>{{ formatarDataBR(l.data) }}</td>
                  <td>{{ nomeCorretora(l.idCorretora) }}</td>
                  <td>{{ nomeMoeda(l.idMoeda) }}</td>
                  <td>{{ labelTipo(l.tipo) }}</td>
                  <td>{{ l.descricao }}</td>
                  <td class="text-end" :class="l.valor >= 0 ? 'text-success' : 'text-danger'">
                     {{ formatarNumero(l.valor, 2) }}
                  </td>
                  <td class="text-center">
                     <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        :disabled="!!l.idMovimento"
                        :title="l.idMovimento ? 'Exclua pela lista de movimentações do papel' : 'Excluir lançamento'"
                        @click="excluirLancamento(l)"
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
</template>

<script lang="ts">
   import { defineComponent, ref, computed, PropType } from 'vue';
   import { IGenerico } from '../interfaces/IGenerico.ts';
   import { IUsuario } from '../interfaces/IUsuario.ts';
   import { ISaldoCorretora, TipoLancamentoSaldo, } from "../interfaces/ISaldoCorretora.ts";
   import { formatarDataBR, formatarNumero } from "../services/calculos.ts";
   import { mensagem } from '../services/funcoes.ts';
   import { acaoSaldoCorretora } from '../store/actions.ts';
   import { useStore } from '../store/index.ts';

   export default defineComponent({
      name: "FormularioRendimento",
      props: {
         usuario: {
            type: {} as PropType<IUsuario>,
            required: true
         },
         corretoras: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         moedas: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         lancamentos: {
            type: Array as PropType<ISaldoCorretora[]>,
            required: true
         }
      },
      components: {
      },
      emits: ["fechar"],
      setup(props, {emit}) {
         const store = useStore();
         const filtroCorretora = ref(0);
         const filtroMoeda = ref(0);

         const lancamentosFiltrados = computed(() =>
            props.lancamentos.filter((l) => {
               const okCorr = !filtroCorretora.value || l.idCorretora === filtroCorretora.value;
               const okMoeda = !filtroMoeda.value || l.idMoeda === filtroMoeda.value;
               return okCorr && okMoeda;
            })
         );
         
         const excluirLancamento = async (l: ISaldoCorretora): Promise<void> => {
            const textoConfirm = l.idTransferencia
               ? "Este lançamento faz parte de uma transferência. Deseja excluir origem e destino?"
               : "Deseja realmente excluir este lançamento de caixa?";

            if (window.confirm(textoConfirm)) {
               const res = await store.dispatch(acaoSaldoCorretora.EXCLUI, l);
               if (res.sucesso) {
                  mensagem("Sucesso", "Lançamento excluído", "O saldo foi recalculado.");
               } else if (res.bloqueado) {
                  mensagem("Atenção", "Exclusão bloqueada", res.mensagem || "Não é possível excluir este registro.");
               } else {
                  mensagem("Falha", "Erro ao excluir", res.mensagem || "Não foi possível excluir.");
               }
            }
         };

         const nomeMoeda = (id: number): string => {
            const item = props.moedas.find((m) => m.id === id);
            return item ? item.nome : "-";
         };

         const nomeCorretora = (id: number): string => {
            const item = props.corretoras.find((c) => c.id === id);
            return item ? item.nome : "-";
         };

         const labelTipo = (tipo: TipoLancamentoSaldo): string => {
            const mapa: Record<TipoLancamentoSaldo, string> = {
               APORTE: 'Aporte',
               RETIRADA: 'Retirada',
               TRANSFERENCIA_ENTRADA: 'Transf. Entrada',
               TRANSFERENCIA_SAIDA: 'Transf. Saída',
               COMPRA: 'Compra Ativo',
               VENDA: 'Venda Ativo',
               PROVENTO: 'Provento',
               DIVIDENDO: 'Dividendo'
            };
            return mapa[tipo] || tipo;
         };

         const fechar = (): void => {
            emit("fechar");
         };

         return({
            filtroCorretora,
            filtroMoeda,
            lancamentosFiltrados,
            nomeMoeda,
            nomeCorretora,
            labelTipo,
            excluirLancamento,
            formatarDataBR,
            formatarNumero,
            fechar
         });
      }
   });
</script>

<style scoped>
   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 16px;
   }
   
   .tabela-scroll {
      max-height: 330px;
      overflow-y: auto;
      border: 1px solid #555;
      border-radius: 4px;
   }

   table thead {
      position: sticky;
      top: 0;
      z-index: 10;
   }
</style>