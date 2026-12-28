<template>
   <div v-if="usuario" class="principal">
      <TituloListas valor="Dashboard" />

      <div class="cards-resumo mb-4">
         <div class="card-metrica">
            <span class="rotulo">Patrimônio Total</span>
            <strong class="valor text-warning">R$ {{ formatarNumero(patrimonioTotal, 2) }}</strong>
         </div>
         <div class="card-metrica">
            <span class="rotulo">Total em Ativos</span>
            <strong class="valor">R$ {{ formatarNumero(totalAtivosReal, 2) }}</strong>
         </div>
         <div class="card-metrica">
            <span class="rotulo">Saldo em Caixa</span>
            <strong class="valor text-info">R$ {{ formatarNumero(totalCaixaReal, 2) }}</strong>
         </div>
         <div class="card-metrica">
            <span class="rotulo">Corretoras / Ativos</span>
            <strong class="valor">{{ resumoCorretoras.length }} / {{ investimentosAtivos.length }}</strong>
         </div>
      </div>

      <h4 class="subtitulo">Resumo por Corretora / Banco</h4>
      <div class="tabela-bloco mb-4">
         <table class="table table-dark table-striped table-sm align-middle mb-0">
            <thead>
               <tr>
                  <th>Corretora / Banco</th>
                  <th>Detalhamento por Tipo</th>
                  <th class="text-end">Saldo Caixa (R$)</th>
                  <th class="text-end">Ativos (R$)</th>
                  <th class="text-end">Total (R$)</th>
                  <th class="text-end">% Portfólio</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="resumoCorretoras.length === 0">
                  <td colspan="6" class="text-center text-muted py-3">
                     Nenhuma corretora com ativos ou saldo cadastrado.
                  </td>
               </tr>
               <tr v-for="corr in resumoCorretoras" :key="corr.idCorretora">
                  <td class="fw-semibold">{{ corr.nome }}</td>
                  <td>
                     <span
                        v-for="tp in corr.tipos"
                        :key="tp.nome"
                        class="badge bg-secondary me-1 mb-1"
                     >
                        {{ tp.nome }}: {{ formatarNumero(tp.valor, 2) }}
                     </span>
                     <span v-if="corr.tipos.length === 0" class="text-muted">Somente saldo</span>
                  </td>
                  <td class="text-end">{{ formatarNumero(corr.saldoCaixaReal, 2) }}</td>
                  <td class="text-end">{{ formatarNumero(corr.totalAtivosReal, 2) }}</td>
                  <td class="text-end fw-semibold text-warning">{{ formatarNumero(corr.totalGeralReal, 2) }}</td>
                  <td class="text-end">{{ formatarPercentual(corr.percentualPortfolio) }}</td>
               </tr>
            </tbody>
         </table>
      </div>

      <h4 class="subtitulo">Evolução por Data de Fechamento (Lotes)</h4>
      <div class="tabela-bloco">
         <table class="table table-dark table-striped table-sm align-middle mb-0">
            <thead>
               <tr>
                  <th>Data</th>
                  <th class="text-end">Total Ativos (R$)</th>
                  <th class="text-end">Dif. Período (R$)</th>
                  <th class="text-end">% Período</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="evolucaoDatas.length === 0">
                  <td colspan="4" class="text-center text-muted py-3">
                     Nenhuma atualização em lote registrada ainda.
                  </td>
               </tr>
               <tr v-for="ev in evolucaoDatas" :key="ev.data">
                  <td>{{ formatarDataBR(ev.data) }}</td>
                  <td class="text-end fw-semibold">{{ formatarNumero(ev.totalAtivos, 2) }}</td>
                  <td class="text-end" :class="ev.diferenca >= 0 ? 'text-success' : 'text-danger'">
                     {{ formatarNumero(ev.diferenca, 2) }}
                  </td>
                  <td class="text-end" :class="ev.percentual >= 0 ? 'text-success' : 'text-danger'">
                     {{ formatarPercentual(ev.percentual) }}
                  </td>
               </tr>
            </tbody>
         </table>
      </div>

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
      calcularSaldosAgrupados,
      formatarDataBR,
      formatarNumero,
      formatarPercentual,
      obterTaxaMoedaAtual,
      ordenarPorDataAsc
   } from "../services/calculos.ts";
   import TituloListas from "../components/TituloListas.vue";
   import DashboardRentabilidadeAnual from "../components/DashboardRentabilidadeAnual.vue";
   import DashboardControleConsumo from "../components/DashboardControleConsumo.vue";

   export default defineComponent({
      name: "DashBoard",
      components: {
         TituloListas,
         DashboardRentabilidadeAnual,
         DashboardControleConsumo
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
         const investimentosAtivos = computed(() => investimentos.value.filter((i) => i.quantidade > 0));

         const obterTaxaMoeda = (idMoeda: number): number =>
            obterTaxaMoedaAtual(
               idMoeda,
               store.state.moeda.moedas || [],
               store.state.historicoPreco.historicoCotacoes || [],
               investimentos.value
            );

         const totalAtivosReal = computed(() => {
            let soma = 0;
            for (const inv of investimentos.value) {
               soma = arredondar(soma + (inv.valorReal || 0), 2);
            }
            return soma;
         });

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

         const patrimonioTotal = computed(() => arredondar(totalAtivosReal.value + totalCaixaReal.value, 2));

         const resumoCorretoras = computed(() => {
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

         const evolucaoDatas = computed(() => {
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
            investimentosAtivos,
            totalAtivosReal,
            totalCaixaReal,
            patrimonioTotal,
            resumoCorretoras,
            evolucaoDatas,
            formatarDataBR,
            formatarNumero,
            formatarPercentual
         };
      }
   });
</script>

<style scoped>
   .cards-resumo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-top: 12px;
   }

   .card-metrica {
      background-color: #333;
      border: 1px solid #666;
      border-radius: 8px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
   }

   .card-metrica .rotulo {
      font-size: 0.85rem;
      color: #ccc;
   }

   .card-metrica .valor {
      font-size: 1.35rem;
   }

   .subtitulo {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 8px;
   }

   .tabela-bloco {
      border: 1px solid #666;
      border-radius: 6px;
      overflow: hidden;
   }
</style>
