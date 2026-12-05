<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Atualização de Cotações em Lote</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <form @submit.prevent="salvarLote">
            <div class="row g-3 mb-3 align-items-end">
               <div class="col-md-3">
                  <label for="lote-data" class="form-label">Data de Referência:</label>
                  <input id="lote-data" type="date" class="form-control" v-model="dataReferencia" required />
               </div>

               <div v-for="cot in cotacoesEditaveis" :key="cot.idMoeda" class="col-md-3">
                  <label :for="`taxa-${cot.idMoeda}`" class="form-label">
                     Cotação {{ cot.nomeMoeda }} (em R$):
                  </label>
                  <input
                     :id="`taxa-${cot.idMoeda}`"
                     type="number"
                     step="0.0001"
                     min="0.0001"
                     class="form-control"
                     v-model.number="cot.taxa"
                     :disabled="cot.ehReal"
                     required
                  />
               </div>
            </div>

            <div class="form-check mb-2">
               <input id="incluir-zerados" type="checkbox" class="form-check-input" v-model="mostrarZerados" />
               <label for="incluir-zerados" class="form-check-label">Exibir também ativos com quantidade zerada</label>
            </div>

            <div class="tabela-scroll">
               <table class="table table-dark table-striped table-sm align-middle mb-0">
                  <thead>
                     <tr>
                        <th>Corretora</th>
                        <th>Papel</th>
                        <th>Moeda</th>
                        <th class="text-end">Qtd.</th>
                        <th class="text-end" style="width: 145px;">Vl. Un. Local</th>
                        <th class="text-end">Valor Local</th>
                        <th class="text-end">Valor R$</th>
                        <th class="text-end">Dif. R$</th>
                        <th class="text-end">%</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr v-if="linhasVisiveis.length === 0">
                        <td colspan="9" class="text-center text-muted py-3">
                           Nenhum investimento ativo para atualizar.
                        </td>
                     </tr>
                     <tr v-for="linha in linhasVisiveis" :key="linha.idInvestimento">
                        <td>{{ linha.nomeCorretora }}</td>
                        <td>{{ linha.nomePapel }}</td>
                        <td>{{ linha.nomeMoeda }}</td>
                        <td class="text-end">{{ formatarNumero(linha.quantidade, 2) }}</td>
                        <td>
                           <input
                              type="number"
                              step="0.0001"
                              min="0"
                              class="form-control form-control-sm text-end"
                              v-model.number="linha.valorUnitarioLocal"
                              required
                           />
                        </td>
                        <td class="text-end">{{ formatarNumero(calcularValorLocal(linha), 2) }}</td>
                        <td class="text-end">{{ formatarNumero(calcularValorReal(linha), 2) }}</td>
                        <td class="text-end" :class="classeValor(calcularPrevia(linha).diferenca)">
                           {{ formatarNumero(calcularPrevia(linha).diferenca, 2) }}
                        </td>
                        <td class="text-end" :class="classeValor(calcularPrevia(linha).percentual)">
                           {{ formatarPercentual(calcularPrevia(linha).percentual) }}
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>

            <div class="modal-rodape">
               <button type="submit" class="btn btn-primary" :disabled="linhasVisiveis.length === 0">
                  Salvar Lote
               </button>
               <button type="button" class="btn btn-secondary" @click="fechar">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, reactive, ref } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      arredondar,
      calcularVariacaoPeriodo,
      ehMoedaReal,
      formatarNumero,
      formatarPercentual,
      obterDataHoje,
      ordenarPorDataAsc
   } from "../services/calculos.ts";
   import { acaoHistoricoPreco } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";

   interface ILinhaLote {
      idInvestimento: number;
      idMoeda: number;
      nomeCorretora: string;
      nomePapel: string;
      nomeMoeda: string;
      quantidade: number;
      valorUnitarioLocal: number;
   }

   interface ICotacaoEditavel {
      idMoeda: number;
      nomeMoeda: string;
      ehReal: boolean;
      taxa: number;
   }

   export default defineComponent({
      name: "ModalAtualizacaoLote",
      emits: ["fechar", "salvo"],
      setup(_props, { emit }) {
         const store = useStore();
         const dataReferencia = ref(obterDataHoje());
         const mostrarZerados = ref(false);

         const moedasUsadasIds = Array.from(
            new Set(store.state.investimento.investimentos.map((inv) => inv.idMoeda))
         );

         const cotacoesHistorico = ordenarPorDataAsc(store.state.historicoPreco.historicoCotacoes || []);

         const cotacoesEditaveis = reactive<ICotacaoEditavel[]>(
            moedasUsadasIds.map((idMoeda) => {
               const moedaObj = store.state.moeda.moedas.find((m) => m.id === idMoeda);
               const nomeMoeda = moedaObj ? moedaObj.nome : `Moeda ${idMoeda}`;
               const isReal = ehMoedaReal(nomeMoeda);
               const cotsMoeda = cotacoesHistorico.filter((c) => c.idMoeda === idMoeda);
               const ultimaCotacao = cotsMoeda.length > 0 ? cotsMoeda[cotsMoeda.length - 1].taxa : 1;
               const invMoeda = store.state.investimento.investimentos.find(
                  (i) => i.idMoeda === idMoeda && i.taxa > 0
               );
               const taxaInicial = isReal ? 1 : (ultimaCotacao > 1 ? ultimaCotacao : (invMoeda ? invMoeda.taxa : 1));

               return {
                  idMoeda,
                  nomeMoeda,
                  ehReal: isReal,
                  taxa: taxaInicial
               };
            })
         );

         const linhas = reactive<ILinhaLote[]>(
            store.state.investimento.investimentos.map((inv) => {
               const corr = store.state.corretora.corretoras.find((c) => c.id === inv.idCorretora);
               const papel = store.state.papel.papeis.find((p) => p.id === inv.idPapel);
               const moeda = store.state.moeda.moedas.find((m) => m.id === inv.idMoeda);

               return {
                  idInvestimento: inv.id,
                  idMoeda: inv.idMoeda,
                  nomeCorretora: corr ? corr.nome : "-",
                  nomePapel: papel ? papel.nome : "-",
                  nomeMoeda: moeda ? moeda.nome : "-",
                  quantidade: inv.quantidade,
                  valorUnitarioLocal: inv.valorUnitarioLocal > 0 ? inv.valorUnitarioLocal : inv.custoMedio
               };
            })
         );

         const linhasVisiveis = computed(() =>
            linhas.filter((l) => mostrarZerados.value || l.quantidade > 0)
         );

         const obterTaxaMoeda = (idMoeda: number): number => {
            const cot = cotacoesEditaveis.find((c) => c.idMoeda === idMoeda);
            return cot && cot.taxa > 0 ? cot.taxa : 1;
         };

         const calcularValorLocal = (linha: ILinhaLote): number =>
            arredondar(linha.quantidade * (linha.valorUnitarioLocal || 0), 2);

         const calcularValorReal = (linha: ILinhaLote): number =>
            arredondar(calcularValorLocal(linha) * obterTaxaMoeda(linha.idMoeda), 2);

         const calcularPrevia = (linha: ILinhaLote) => {
            const taxa = obterTaxaMoeda(linha.idMoeda);
            const valorReal = calcularValorReal(linha);
            const historicos = ordenarPorDataAsc(
               (store.state.historicoPreco.historicoPrecos || []).filter(
                  (h) => h.idInvestimento === linha.idInvestimento && h.data < dataReferencia.value
               )
            );
            const anterior = historicos.length > 0 ? historicos[historicos.length - 1] : undefined;
            const movimentosInv = (store.state.movimento.movimentos || []).filter(
               (m) => m.idInvestimento === linha.idInvestimento
            );

            const cotacoesMoeda = (store.state.historicoPreco.historicoCotacoes || [])
               .filter((c) => c.idMoeda === linha.idMoeda && c.data !== dataReferencia.value)
               .map((c) => ({ data: c.data, taxa: c.taxa }));
            cotacoesMoeda.push({ data: dataReferencia.value, taxa });

            return calcularVariacaoPeriodo(
               valorReal,
               anterior,
               movimentosInv,
               dataReferencia.value,
               cotacoesMoeda,
               taxa
            );
         };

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

         const salvarLote = async (): Promise<void> => {
            if (!dataReferencia.value) {
               mensagem("Atenção", "Data obrigatória", "Informe a data de referência.");
            } else {
               const resultado = await store.dispatch(acaoHistoricoPreco.ATUALIZAR_LOTE, {
                  data: dataReferencia.value,
                  cotacoesMoedas: cotacoesEditaveis.map((c) => ({
                     idMoeda: c.idMoeda,
                     taxa: c.ehReal ? 1 : c.taxa
                  })),
                  itens: linhasVisiveis.value.map((l) => ({
                     idInvestimento: l.idInvestimento,
                     idMoeda: l.idMoeda,
                     valorUnitarioLocal: l.valorUnitarioLocal
                  }))
               });

               if (resultado.sucesso) {
                  mensagem("Sucesso", "Cotações atualizadas", "Histórico de preços e patrimônio atualizados em lote!");
                  emit("salvo");
               } else {
                  mensagem("Falha", "Erro ao atualizar lote", resultado.mensagem || "Erro ao salvar cotações.");
               }
            }
         };

         return {
            dataReferencia,
            mostrarZerados,
            cotacoesEditaveis,
            linhasVisiveis,
            calcularValorLocal,
            calcularValorReal,
            calcularPrevia,
            classeValor,
            formatarNumero,
            formatarPercentual,
            fechar,
            salvarLote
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
      max-width: 1060px;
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
      max-height: 390px;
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
