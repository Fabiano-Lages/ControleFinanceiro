<template>
   <div v-if="usuario" class="principal">
      <TituloListas valor="Dashboard" />

      <DashboardScore 
         :investimentos="investimentos"
         :patrimonioTotal="patrimonioTotal"
         :resumoCorretoras="resumoCorretoras"
         :totalAtivosReal="totalAtivosReal"
         :totalCaixaReal="totalCaixaReal"
      />

      <DashboardResumoCorretoras
         :resumoCorretoras="resumoCorretoras"
      />

      <DashboardEvolucao
         :evolucaoDatas="evolucaoDatas"
      />

      <DashboardRentabilidadeAnual />

      <DashboardControleConsumo />
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoConcessionaria,
      acaoConsumo,
      acaoCorretora,
      acaoHistoricoPreco,
      acaoInvestimento,
      acaoMoeda,
      acaoMovimento,
      acaoPapel,
      acaoSaldoCorretora,
      acaoTipoInvestimento
   } from "../store/actions.ts";
   import {
      arredondar,
      formatarDataBR,
      formatarNumero,
      formatarPercentual,
      ordenarPorDataAsc,
      calcularSaldosAgrupados, 
      obterTaxaMoedaAtual 
   } from "../services/calculos.ts";
   import TituloListas from "../components/TituloListas.vue";
   import DashboardRentabilidadeAnual from "../components/Dashboard/DashboardRentabilidadeAnual.vue";
   import DashboardControleConsumo from "../components/Dashboard/DashboardControleConsumo.vue";
   import DashboardScore from "../components/Dashboard/DashboardScore.vue";
   import DashboardResumoCorretoras from '../components/Dashboard/DashboardResumoCorretoras.vue';
   import DashboardEvolucao from "../components/Dashboard/DashboardEvolucao.vue";
   import { IResumoCorretora } from "../interfaces/IResumoCorretora.ts";
   import { IEvolucao } from "../interfaces/IEvolucao.ts";
   
   export default defineComponent({
      name: "DashBoard",
      components: {
         TituloListas,
         DashboardRentabilidadeAnual,
         DashboardControleConsumo,
         DashboardScore,
         DashboardResumoCorretoras,
         DashboardEvolucao
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);

         const carregarTudo = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoCorretora.LISTA),
                  store.dispatch(acaoTipoInvestimento.LISTA),
                  store.dispatch(acaoPapel.LISTA),
                  store.dispatch(acaoMoeda.LISTA),
                  store.dispatch(acaoInvestimento.LISTA),
                  store.dispatch(acaoMovimento.LISTA),
                  store.dispatch(acaoHistoricoPreco.LISTA),
                  store.dispatch(acaoSaldoCorretora.LISTA),
                  store.dispatch(acaoConcessionaria.LISTA),
                  store.dispatch(acaoConsumo.LISTA)
               ]);
            } catch (error) {
               console.error("Erro ao carregar dados do dashboard:", error);
            }
         };

         onMounted(() => {
            carregarTudo();
         });

         const investimentos = computed(() => store.state.investimento.investimentos || []);
         const obterTaxaMoeda = (idMoeda: number): number =>
            obterTaxaMoedaAtual(
               idMoeda,
               store.state.moeda.moedas || [],
               store.state.historicoPreco.historicoCotacoes || [],
               investimentos.value
            );

         const saldosPorCorretora = computed(() => {
            const agrupados = calcularSaldosAgrupados(store.state.saldoCorretora.lancamentos || []);
            const mapa = new Map<number, number>();
            for (const item of agrupados) {
               const valorReal = arredondar(item.saldo * obterTaxaMoeda(item.idMoeda), 2);
               mapa.set(item.idCorretora, arredondar((mapa.get(item.idCorretora) || 0) + valorReal, 2));
            }
            return mapa;
         });

         const totalCaixaReal = computed(() => {
            let soma = 0;
            for (const val of saldosPorCorretora.value.values()) {
               soma = arredondar(soma + val, 2);
            }
            return soma;
         });

         const totalAtivosReal = computed(() => {
            let soma = 0;
            for (const inv of investimentos.value) {
               soma = arredondar(soma + (inv.valorReal || 0), 2);
            }
            return soma;
         });

         const patrimonioTotal = computed(() => arredondar(totalAtivosReal.value + totalCaixaReal.value, 2));

         const resumoCorretoras = computed<IResumoCorretora[]>(() => {
            const corretoras = store.state.corretora.corretoras || [];
            const tipos = store.state.tipoInvestimento.tipoInvestimentos || [];

            return corretoras
               .map((corr) => {
                  const ativosCorr = investimentos.value.filter((i) => i.idCorretora === corr.id && i.valorReal > 0);
                  const mapaTipos = new Map<string, number>();
                  let somaAtivos = 0;

                  for (const inv of ativosCorr) {
                     somaAtivos = arredondar(somaAtivos + inv.valorReal, 2);
                     const tipoObj = tipos.find((t) => t.id === inv.idTipoInvestimento);
                     const nomeTipo = tipoObj ? tipoObj.nome : "Outros";
                     mapaTipos.set(nomeTipo, arredondar((mapaTipos.get(nomeTipo) || 0) + inv.valorReal, 2));
                  }

                  const saldoCaixaReal = saldosPorCorretora.value.get(corr.id) || 0;
                  const totalGeralReal = arredondar(somaAtivos + saldoCaixaReal, 2);
                  const percentualPortfolio = patrimonioTotal.value > 0
                     ? arredondar((totalGeralReal / patrimonioTotal.value) * 100, 2)
                     : 0;

                  return {
                     idCorretora: corr.id,
                     nome: corr.nome,
                     tipos: Array.from(mapaTipos.entries()).map(([nome, valor]) => ({ nome, valor })),
                     saldoCaixaReal,
                     totalAtivosReal: somaAtivos,
                     totalGeralReal,
                     percentualPortfolio
                  };
               })
               .filter((c) => c.totalAtivosReal !== 0 || c.saldoCaixaReal !== 0);
         });

         const evolucaoDatas = computed<IEvolucao[]>(() => {
            const historicos = ordenarPorDataAsc(store.state.historicoPreco.historicoPrecos || []);
            const porData = new Map<string, { totalAtivos: number; diferenca: number }>();

            for (const h of historicos) {
               const atual = porData.get(h.data) || { totalAtivos: 0, diferenca: 0 };
               atual.totalAtivos = arredondar(atual.totalAtivos + h.valorAtual, 2);
               atual.diferenca = arredondar(atual.diferenca + h.diferenca, 2);
               porData.set(h.data, atual);
            }

            return Array.from(porData.entries()).map(([data, vals]) => {
               const base = arredondar(vals.totalAtivos - vals.diferenca, 2);
               const percentual = base > 0 ? arredondar((vals.diferenca / base) * 100, 2) : 0;

               return {
                  data,
                  totalAtivos: vals.totalAtivos,
                  diferenca: vals.diferenca,
                  percentual
               };
            }).reverse();
         });

         return {
            usuario,
            resumoCorretoras,
            evolucaoDatas,
            formatarDataBR,
            formatarNumero,
            formatarPercentual,
            investimentos,
            patrimonioTotal,
            totalAtivosReal,
            totalCaixaReal
         };
      }
   });
</script>

<style scoped>
</style>
