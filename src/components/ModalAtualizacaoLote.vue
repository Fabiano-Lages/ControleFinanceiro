<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Atualização de Cotações em Lote</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <form @submit.prevent="salvarLote">
            <ControleCotacoesLote
               :cotacoes-editaveis="cotacoesEditaveis"
               :data-referencia="dataReferencia"
               :carregando-cotacoes="carregandoCotacoes"
               @atualizarCotacoesOnline="atualizarCotacoesOnline"
               @update:dataReferencia="atualizaDataReferencia"
            />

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
                        <th class="text-end">Vl. Un. loc. Inicial</th>
                        <th class="text-end" style="width: 145px;">Novo Valor Un. Local</th>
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
                     <RegistroInvestimentoLote
                        v-else
                        v-for="linha in linhasVisiveis"
                        :key="linha.idInvestimento"
                        :linha="linha"
                        :cotacoes-editaveis="cotacoesEditaveis"
                        :data-referencia="dataReferencia"
                        @atualizaValorLocal="atualizaValorLocal"
                     />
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
      ehMoedaReal,
      formatarNumero,
      formatarPercentual,
      obterDataHoje,
      ordenarPorDataAsc
   } from "../services/calculos.ts";
   import { buscarCotacoesMoedas, buscarCotacoesB3, buscarCotacoesEUA } from "../services/cotacoes.ts";
   import { acaoHistoricoPreco } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";
   import { ILinhaLote } from "../interfaces/ILinhaLote.ts";
   import { ICotacaoEditavel } from "../interfaces/ICotacaoEditavel.ts";
   import { IPrecoInvestimento } from "../interfaces/IPrecoInvestimento.ts";
   import ControleCotacoesLote from "./ControleCotacoesLote.vue";
   import RegistroInvestimentoLote from "./RegistroInvestimentoLote.vue";

   export default defineComponent({
      name: "ModalAtualizacaoLote",
      emits: ["fechar", "salvo"],
      components: {
         ControleCotacoesLote,
         RegistroInvestimentoLote
      },
      setup(_props, { emit }) {
         const store = useStore();
         const dataReferencia = ref(obterDataHoje());
         const mostrarZerados = ref(false);
         const tiposComCota = computed(() => store.state.tipoInvestimento.tipoInvestimentos.filter((i) => i.controlePorCota).map((i) => i.id));
         const idMoedaBR = computed(() => store.state.moeda.moedas.find((m) => m.nome.indexOf("Real") > -1 || m.nome.indexOf("BRL") >-1)?.id);
         const papeis = computed(() => store.state.papel.papeis);
         const tickerBR = computed(() => 
            store.state.investimento.investimentos
               .filter((i) => tiposComCota.value.includes(i.idTipoInvestimento) && i.idMoeda == idMoedaBR.value)
               .map(i => i.idPapel)
         );
         const tickerUS = computed(() => 
            store.state.investimento.investimentos
               .filter((i) => tiposComCota.value.includes(i.idTipoInvestimento) && i.idMoeda != idMoedaBR.value)
               .map(i => i.idPapel)
         );
         const carregandoCotacoes = ref(false);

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
               const papel = papeis.value.find((p) => p.id === inv.idPapel);
               const moeda = store.state.moeda.moedas.find((m) => m.id === inv.idMoeda);

               return {
                  idInvestimento: inv.id,
                  idMoeda: inv.idMoeda,
                  nomeCorretora: corr ? corr.nome : "-",
                  nomePapel: papel ? papel.nome : "-",
                  nomeMoeda: moeda ? moeda.nome : "-",
                  quantidade: inv.quantidade,
                  valorUnitarioLocal: inv.valorUnitarioLocal > 0 ? inv.valorUnitarioLocal : inv.custoMedio,
                  valorUnitarioInicial: inv.valorUnitarioLocal > 0 ? inv.valorUnitarioLocal : inv.custoMedio
               };
            })
         );

         const linhasVisiveis = computed(() =>
            linhas.filter((l) => mostrarZerados.value || l.quantidade > 0)
         );

         const fechar = (): void => {
            emit("fechar");
         };

         const atualizarCotacoesOnline = async (): Promise<void> => {
            if (!carregandoCotacoes.value) {
               carregandoCotacoes.value = true;

               try {
                  const siglasMoedas = cotacoesEditaveis
                     .filter((i) => !i.ehReal)
                     .map((i) => i.nomeMoeda.split("-")[0].trim().toUpperCase());

                  const idsB3 = new Set(tickerBR.value);
                  const idsUS = new Set(tickerUS.value);

                  const tickersB3 = papeis.value
                     .filter((p) => idsB3.has(p.id))
                     .map((p) => p.nome.split("-")[0].trim().toUpperCase());

                  const tickersUS = papeis.value
                     .filter((p) => idsUS.has(p.id))
                     .map((p) => p.nome.split("-")[0].trim().toUpperCase());


                  const [cotacoes, cotacoesBR, cotacoesUS] = await Promise.all([
                     buscarCotacoesMoedas(siglasMoedas),
                     buscarCotacoesB3(tickersB3),
                     buscarCotacoesEUA(tickersUS)
                  ]);

                  cotacoesEditaveis
                     .filter((i) => !i.ehReal)
                     .forEach((item) => {
                        const sigla = item.nomeMoeda.split("-")[0].trim().toUpperCase();
                        const moeda = cotacoes[sigla];
                        if (moeda && moeda.preco !== null) {
                           item.taxa = arredondar(moeda.preco, 4);
                        }
                     });

                  const allTickers : Set<string> = new Set([...tickersB3, ...tickersUS].map(t => t.trim().toUpperCase()));
                  linhasVisiveis.value
                     .forEach((ln) => {
                        const ticker = ln.nomePapel.split("-")[0].trim().toUpperCase();
                        if(allTickers.has(ticker)) {
                           const ehBrasil = ln.idMoeda === idMoedaBR.value;
                           const resultado = ehBrasil ? cotacoesBR[ticker] : cotacoesUS[ticker];

                           if (resultado?.preco != null) {
                              ln.valorUnitarioLocal = arredondar(resultado.preco, 4);
                           } else {
                              mensagem("Falha", "Cotação não encontrada", `Não foi encontrada a cotação para ${ticker}.`);
                           }
                        }
                     });

                  mensagem("Sucesso", "Cotações online", "Cotações carregadas! Revise os valores antes de salvar o lote.");
               } finally {
                  carregandoCotacoes.value = false;
               }
            }
         };

         const atualizaValorLocal = (preco: IPrecoInvestimento): void => {
            const linha = linhas.find((l) => l.idInvestimento === preco.idInvestimento);
            if (linha) {
               linha.valorUnitarioLocal = preco.valorUnitarioLocal;
            }
         };

         const atualizaDataReferencia = (novaData: string): void => {
            dataReferencia.value = novaData;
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
            formatarNumero,
            formatarPercentual,
            fechar,
            atualizarCotacoesOnline,
            salvarLote,
            carregandoCotacoes,
            atualizaValorLocal,
            atualizaDataReferencia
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
