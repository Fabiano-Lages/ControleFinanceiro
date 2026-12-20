<template>
   <div class="principal">
      <header>
         <TituloListas valor="Investimentos" />
      </header>
      <div class="trabalho">
         <div class="controle">
            <ControleFiltroInvestimento @filtrar="aplicarFiltro" />
            <div class="pnBotoes">
               <ControleInvestimento
                  :possuiSelecao="!!investimentoSelecionado"
                  @adicionar="abrirNovoInvestimento"
                  @editar="abrirEditarInvestimento"
                  @remover="removerInvestimento"
               />
               <ControleMovimento
                  :possuiSelecao="!!investimentoSelecionado"
                  :possuiInvestimentos="investimentos.length > 0"
                  :controlePorCota="investimentoSelecionadoControlePorCota"
                  @novaMovimentacao="abrirNovaMovimentacao"
                  @listarMovimentos="abrirListaMovimentos"
                  @listarCotacoes="abrirHistoricoPapel"
                  @atualizarLote="abrirAtualizacaoLote"
                  @desdobramento="abrirEventoCotas('D')"
                  @grupamento="abrirEventoCotas('G')"
               />
            </div>
         </div>

         <div class="caixa-resumo d-flex flex-row gap-0">
            <ListaSaldos 
               :saldosExibicao="saldosExibicao"
            />
            <ControleCash
               @abrirCaixa="abrirCaixa"
            />
         </div>

         <div class="corpo">
            <TabelaInvestimento
               :lista="listaFiltrada"
               :idSelecionado="idSelecionado"
               :totalCaixaReal="totalCaixaFiltradoReal"
               @selecionar="selecionarInvestimento"
               @editar="abrirEditarInvestimento"
            />
         </div>
      </div>

      <ModalInvestimento
         v-if="modalInvestimentoAberto"
         :registroEdicao="registroEdicao"
         @fechar="modalInvestimentoAberto = false"
         @salvar="salvarInvestimento"
      />

      <ModalMovimento
         v-if="modalMovimentoAberto && investimentoSelecionado"
         :investimento="investimentoSelecionado"
         @fechar="modalMovimentoAberto = false"
         @salvo="modalMovimentoAberto = false"
      />

      <ModalListaMovimentos
         v-if="modalListaMovimentosAberto && investimentoSelecionado"
         :investimento="investimentoSelecionado"
         @fechar="modalListaMovimentosAberto = false"
         @novaMovimentacao="trocarParaNovaMovimentacao"
      />

      <ModalHistoricoPapel
         v-if="modalHistoricoAberto && investimentoSelecionado"
         :investimento="investimentoSelecionado"
         @fechar="modalHistoricoAberto = false"
      />

      <ModalAtualizacaoLote
         v-if="modalLoteAberto"
         @fechar="modalLoteAberto = false"
         @salvo="modalLoteAberto = false"
      />

      <ModalSaldoCorretora
         v-if="modalCaixaAberto"
         :abaInicial="abaCaixaInicial"
         @fechar="modalCaixaAberto = false"
      />

      <ModalEventoCotas
         v-if="modalEventoCotasAberto && investimentoSelecionado"
         :investimento="investimentoSelecionado"
         :tipoEvento="tipoEventoCotas"
         @fechar="modalEventoCotasAberto = false"
         @salvo="modalEventoCotasAberto = false"
      />
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted, reactive, ref } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoCorretora,
      acaoHistoricoPreco,
      acaoInvestimento,
      acaoMoeda,
      acaoMovimento,
      acaoPapel,
      acaoSaldoCorretora,
      acaoTipoInvestimento
   } from "../store/actions.ts";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import {
      arredondar,
      calcularSaldosAgrupados,
      formatarNumero,
      obterTaxaMoedaAtual
   } from "../services/calculos.ts";
   import { mensagem, notificarExclusao, notificarSalvamento, IResultadoExclusao } from "../services/funcoes.ts";
   import TituloListas from "../components/TituloListas.vue";
   import ControleInvestimento from "../components/ControleInvestimento.vue";
   import ControleMovimento from "../components/ControleMovimento.vue";
   import ControleFiltroInvestimento, { IFiltroInvestimento } from "../components/ControleFiltroInvestimento.vue";
   import ListaSaldos from "../components/ListaSaldos.vue";
   import ControleCash from "../components/ControleCash.vue";
   import TabelaInvestimento from "../components/TabelaInvestimento.vue";
   import { IInvestimentoExibicao } from "../components/RegistroInvestimento.vue";
   import ModalInvestimento from "../components/ModalInvestimento.vue";
   import ModalMovimento from "../components/ModalMovimento.vue";
   import ModalListaMovimentos from "../components/ModalListaMovimentos.vue";
   import ModalHistoricoPapel from "../components/ModalHistoricoPapel.vue";
   import ModalAtualizacaoLote from "../components/ModalAtualizacaoLote.vue";
   import ModalSaldoCorretora from "../components/ModalSaldoCorretora.vue";
   import ModalEventoCotas from "../components/ModalEventoCotas.vue";
   import { AbaSaldoCorretora } from "../interfaces/ISaldoCorretora.ts";
   import { IItemSaldo } from "../interfaces/IItemSaldo.ts";

   export default defineComponent({
      name: "Investimentos",
      components: {
         TituloListas,
         ControleInvestimento,
         ControleMovimento,
         ControleFiltroInvestimento,
         ListaSaldos,
         ControleCash,
         TabelaInvestimento,
         ModalInvestimento,
         ModalMovimento,
         ModalListaMovimentos,
         ModalHistoricoPapel,
         ModalAtualizacaoLote,
         ModalSaldoCorretora,
         ModalEventoCotas
      },
      setup() {
         const store = useStore();
         const idSelecionado = ref(0);
         const filtro = reactive<IFiltroInvestimento>({
            idCorretora: 0,
            idTipoInvestimento: 0,
            idPapel: 0
         });

         const modalInvestimentoAberto = ref(false);
         const registroEdicao = ref<IInvestimento | null>(null);
         const modalMovimentoAberto = ref(false);
         const modalListaMovimentosAberto = ref(false);
         const modalHistoricoAberto = ref(false);
         const modalLoteAberto = ref(false);
         const modalCaixaAberto = ref(false);
         const abaCaixaInicial = ref<AbaSaldoCorretora>('Aporte');
         const modalEventoCotasAberto = ref(false);
         const tipoEventoCotas = ref<'D' | 'G'>('D');

         const carregarDados = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoCorretora.LISTA),
                  store.dispatch(acaoTipoInvestimento.LISTA),
                  store.dispatch(acaoPapel.LISTA),
                  store.dispatch(acaoMoeda.LISTA),
                  store.dispatch(acaoInvestimento.LISTA),
                  store.dispatch(acaoMovimento.LISTA),
                  store.dispatch(acaoHistoricoPreco.LISTA),
                  store.dispatch(acaoSaldoCorretora.LISTA)
               ]);
            } catch (error) {
               console.error("Erro ao carregar carteira de investimentos:", error);
               mensagem("Falha", "Erro ao carregar", "Não foi possível carregar os dados de investimentos.");
            }
         };

         onMounted(() => {
            carregarDados();
         });

         const investimentos = computed(() => store.state.investimento.investimentos || []);

         const listaEnriquecida = computed<IInvestimentoExibicao[]>(() => {
            const corretoras = store.state.corretora.corretoras || [];
            const papeis = store.state.papel.papeis || [];
            const tipos = store.state.tipoInvestimento.tipoInvestimentos || [];
            const moedas = store.state.moeda.moedas || [];

            const lista = investimentos.value.map((inv) => {
               const corr = corretoras.find((c) => c.id === inv.idCorretora);
               const pap = papeis.find((p) => p.id === inv.idPapel);
               const tip = tipos.find((t) => t.id === inv.idTipoInvestimento);
               const moe = moedas.find((m) => m.id === inv.idMoeda);

               return {
                  ...inv,
                  nomeCorretora: corr ? corr.nome : "-",
                  nomePapel: pap ? pap.nome : "-",
                  nomeTipo: tip ? tip.nome : "-",
                  nomeMoeda: moe ? moe.nome : "-"
               };
            });

            lista.sort((a, b) => {
               let comp = a.nomeCorretora.localeCompare(b.nomeCorretora);
               if (comp === 0) {
                  comp = a.nomePapel.localeCompare(b.nomePapel);
               }
               return comp;
            });

            return lista;
         });

         const listaFiltrada = computed(() =>
            listaEnriquecida.value.filter((item) => {
               const okCorr = !filtro.idCorretora || item.idCorretora === filtro.idCorretora;
               const okTipo = !filtro.idTipoInvestimento || item.idTipoInvestimento === filtro.idTipoInvestimento;
               const okPapel = !filtro.idPapel || item.idPapel === filtro.idPapel;
               return okCorr && okTipo && okPapel;
            })
         );

         const investimentoSelecionado = computed<IInvestimento | null>(() => {
            const encontrado = investimentos.value.find((i) => i.id === idSelecionado.value);
            return encontrado || null;
         });

         const investimentoSelecionadoControlePorCota = computed<boolean>(() => {
            let controla = false;
            if (investimentoSelecionado.value) {
               const tipo = (store.state.tipoInvestimento.tipoInvestimentos || []).find(
                  (t) => t.id === investimentoSelecionado.value?.idTipoInvestimento
               );
               controla = !!tipo?.controlePorCota;
            }
            return controla;
         });

         const obterTaxaMoeda = (idMoeda: number): number =>
            obterTaxaMoedaAtual(
               idMoeda,
               store.state.moeda.moedas || [],
               store.state.historicoPreco.historicoCotacoes || [],
               investimentos.value
            );

         const saldosExibicao = computed<IItemSaldo[]>(() => {
            const lancamentos = store.state.saldoCorretora.lancamentos || [];
            const agrupados = calcularSaldosAgrupados(lancamentos);
            const corretoras = store.state.corretora.corretoras || [];
            const moedas = store.state.moeda.moedas || [];

            return agrupados
               .filter((s) => !filtro.idCorretora || s.idCorretora === filtro.idCorretora)
               .map((s) => {
                  const corr = corretoras.find((c) => c.id === s.idCorretora);
                  const moe = moedas.find((m) => m.id === s.idMoeda);
                  const taxa = obterTaxaMoeda(s.idMoeda);
                  return {
                     ...s,
                     nomeCorretora: corr ? corr.nome : "-",
                     nomeMoeda: moe ? moe.nome : "-",
                     saldoReal: arredondar(s.saldo * taxa, 2)
                  } as IItemSaldo;
               })
               .sort((a, b) => a.nomeCorretora.localeCompare(b.nomeCorretora));
         });

         const totalCaixaFiltradoReal = computed(() => {
            let soma = 0;
            for (const s of saldosExibicao.value) {
               soma = arredondar(soma + s.saldoReal, 2);
            }
            return soma;
         });

         const aplicarFiltro = (novoFiltro: IFiltroInvestimento): void => {
            filtro.idCorretora = novoFiltro.idCorretora;
            filtro.idTipoInvestimento = novoFiltro.idTipoInvestimento;
            filtro.idPapel = novoFiltro.idPapel;
         };

         const selecionarInvestimento = (item: IInvestimentoExibicao): void => {
            idSelecionado.value = item.id;
         };

         const abrirNovoInvestimento = (): void => {
            registroEdicao.value = null;
            modalInvestimentoAberto.value = true;
         };

         const abrirEditarInvestimento = (item?: IInvestimentoExibicao): void => {
            const alvo = item ? item : investimentoSelecionado.value;
            if (alvo) {
               idSelecionado.value = alvo.id;
               registroEdicao.value = { ...alvo };
               modalInvestimentoAberto.value = true;
            }
         };

         const salvarInvestimento = async (dados: IInvestimento): Promise<void> => {
            let resultado = false;
            if (dados.id) {
               resultado = await store.dispatch(acaoInvestimento.ALTERA, dados);
            } else {
               const dadosSemId: Partial<IInvestimento> = Object.assign({}, dados);
               delete dadosSemId.id;
               resultado = await store.dispatch(acaoInvestimento.ADICIONA, dadosSemId);
            }
            notificarSalvamento(resultado, "investimento", "o");
            if (resultado) {
               modalInvestimentoAberto.value = false;
            }
         };

         const removerInvestimento = async (): Promise<void> => {
            if (investimentoSelecionado.value) {
               if (window.confirm("Deseja realmente excluir este investimento?")) {
                  const id = investimentoSelecionado.value.id;
                  const resultado: IResultadoExclusao = await store.dispatch(acaoInvestimento.EXCLUI, id);
                  notificarExclusao(resultado, "investimento", "o");
                  if (resultado.sucesso) {
                     idSelecionado.value = 0;
                  }
               }
            }
         };

         const abrirNovaMovimentacao = (): void => {
            if (investimentoSelecionado.value) {
               modalMovimentoAberto.value = true;
            }
         };

         const abrirListaMovimentos = (): void => {
            if (investimentoSelecionado.value) {
               modalListaMovimentosAberto.value = true;
            }
         };

         const trocarParaNovaMovimentacao = (): void => {
            modalListaMovimentosAberto.value = false;
            modalMovimentoAberto.value = true;
         };

         const abrirHistoricoPapel = (): void => {
            if (investimentoSelecionado.value) {
               modalHistoricoAberto.value = true;
            }
         };

         const abrirAtualizacaoLote = (): void => {
            if (investimentos.value.length > 0) {
               modalLoteAberto.value = true;
            }
         };

         const abrirCaixa = (aba: AbaSaldoCorretora): void => {
            abaCaixaInicial.value = aba;
            modalCaixaAberto.value = true;
         };

         const abrirEventoCotas = (tipo: 'D' | 'G'): void => {
            if (investimentoSelecionado.value && investimentoSelecionadoControlePorCota.value) {
               tipoEventoCotas.value = tipo;
               modalEventoCotasAberto.value = true;
            }
         };

         return {
            idSelecionado,
            investimentos,
            listaFiltrada,
            investimentoSelecionado,
            saldosExibicao,
            totalCaixaFiltradoReal,
            modalInvestimentoAberto,
            registroEdicao,
            modalMovimentoAberto,
            modalListaMovimentosAberto,
            modalHistoricoAberto,
            modalLoteAberto,
            modalCaixaAberto,
            abaCaixaInicial,
            modalEventoCotasAberto,
            tipoEventoCotas,
            investimentoSelecionadoControlePorCota,
            formatarNumero,
            aplicarFiltro,
            selecionarInvestimento,
            abrirNovoInvestimento,
            abrirEditarInvestimento,
            salvarInvestimento,
            removerInvestimento,
            abrirNovaMovimentacao,
            abrirListaMovimentos,
            trocarParaNovaMovimentacao,
            abrirHistoricoPapel,
            abrirAtualizacaoLote,
            abrirCaixa,
            abrirEventoCotas
         };
      }
   });
</script>

<style scoped>
   .trabalho {
      gap: 12px;
      flex-direction: column;
      align-items: stretch;
   }

   .controle {
      width: 95%;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin: auto;
      position: sticky;
      top: 0;
      z-index: 10;
      background-color: #555;
   }

   .pnBotoes {
      min-width: 320px;
      display: flex;
      justify-content: flex-end;
      gap: 16px;
   }

   .caixa-resumo {
      width: 95%;
      margin: 0 auto;
      background-color: #3a3a3a;
      border: 1px solid #666;
      border-radius: 6px;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
   }

   .caixa-saldos {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
   }

   .caixa-titulo {
      font-weight: 600;
      font-size: 0.95rem;
   }

   .caixa-vazio {
      color: #bbb;
      font-size: 0.9rem;
   }

   .caixa-acoes {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
   }

   .corpo {
      width: 100%;
   }
</style>
