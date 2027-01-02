<template>
   <div class="kpi-rentabilidade mt-4">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
         <h4 class="subtitulo mb-0">Rentabilidade Mensal por Instituição</h4>
         <div class="d-flex align-items-center gap-2">
            <label for="filtro-ano-rentabilidade" class="form-label mb-0 small text-light">Ano:</label>
            <select
               id="filtro-ano-rentabilidade"
               class="form-select form-select-sm bg-dark text-light border-secondary seletor-ano"
               v-model.number="anoSelecionado"
            >
               <option v-for="ano in anosDisponiveis" :key="ano" :value="ano">{{ ano }}</option>
            </select>
         </div>
      </div>

      <div class="table-responsive tabela-bloco mb-4">
         <table class="table table-dark table-bordered table-sm align-middle mb-0 tabela-anual">
            <thead>
               <tr>
                  <th class="col-instituicao">Instituição</th>
                  <th v-for="mes in nomesMeses" :key="mes" class="text-end">{{ mes }}</th>
                  <th class="text-end col-total">Total</th>
                  <th class="text-end">Rendimento médio a/m</th>
                  <th class="text-end">Rendimento projetado</th>
               </tr>
            </thead>
            <tbody>
               <tr v-if="dadosAnuais.instituicoes.length === 0">
                  <td :colspan="16" class="text-center text-muted py-3">
                     Nenhuma instituição com movimentação ou histórico para {{ anoSelecionado }}.
                  </td>
               </tr>

               <tr v-for="inst in dadosAnuais.instituicoes" :key="inst.idCorretora">
                  <td class="fw-semibold">{{ inst.nome }}</td>
                  <td
                     v-for="cel in inst.meses"
                     :key="cel.mes"
                     class="text-end"
                     :class="cel.possuiDados ? classeValor(cel.valor) : 'text-muted'"
                  >
                     {{ cel.possuiDados ? formatarPercentual(cel.valor) : '-' }}
                  </td>
                  <td class="text-end col-total">
                     <div class="data-bar-wrapper">
                        <div class="data-bar-eixo">
                           <div
                              v-if="inst.total < 0"
                              class="data-bar-neg"
                              :style="{ width: larguraBarra(inst.total) }"
                           ></div>
                           <div
                              v-if="inst.total > 0"
                              class="data-bar-pos"
                              :style="{ width: larguraBarra(inst.total) }"
                           ></div>
                        </div>
                        <span class="data-bar-texto fw-semibold" :class="classeValor(inst.total)">
                           {{ formatarPercentual(inst.total) }}
                        </span>
                     </div>
                  </td>
                  <td class="text-end" :class="classeValor(inst.mediaMensal)">
                     {{ formatarPercentual(inst.mediaMensal) }}
                  </td>
                  <td class="text-end" :class="classeValor(inst.projetado)">
                     {{ formatarPercentual(inst.projetado) }}
                  </td>
               </tr>

               <tr class="linha-carteira">
                  <td class="fw-bold">Carteira</td>
                  <td
                     v-for="cel in dadosAnuais.carteira.meses"
                     :key="cel.mes"
                     class="text-end fw-semibold"
                     :class="cel.possuiDados ? classeValor(cel.valor) : 'text-muted'"
                  >
                     {{ cel.possuiDados ? formatarPercentual(cel.valor) : '-' }}
                  </td>
                  <td class="text-end fw-bold" :class="classeValor(dadosAnuais.carteira.total)">
                     {{ formatarPercentual(dadosAnuais.carteira.total) }}
                  </td>
                  <td class="text-end fw-semibold" :class="classeValor(dadosAnuais.carteira.mediaMensal)">
                     {{ formatarPercentual(dadosAnuais.carteira.mediaMensal) }}
                  </td>
                  <td class="text-end fw-semibold" :class="classeValor(dadosAnuais.carteira.projetado)">
                     {{ formatarPercentual(dadosAnuais.carteira.projetado) }}
                  </td>
               </tr>

               <tr class="linha-rendimento">
                  <td class="fw-bold">Rendimento (R$)</td>
                  <td
                     v-for="cel in dadosAnuais.rendimento.meses"
                     :key="cel.mes"
                     class="text-end"
                     :class="cel.possuiDados ? classeValor(cel.valor) : 'text-muted'"
                  >
                     {{ cel.possuiDados ? formatarNumero(cel.valor, 2) : '-' }}
                  </td>
                  <td class="text-end fw-bold" :class="classeValor(dadosAnuais.rendimento.total)">
                     {{ formatarNumero(dadosAnuais.rendimento.total, 2) }}
                  </td>
                  <td class="text-end" :class="classeValor(dadosAnuais.rendimento.mediaMensal)">
                     {{ formatarNumero(dadosAnuais.rendimento.mediaMensal, 2) }}
                  </td>
                  <td class="text-end" :class="classeValor(dadosAnuais.rendimento.projetado)">
                     {{ formatarNumero(dadosAnuais.rendimento.projetado, 2) }}
                  </td>
               </tr>

               <tr class="linha-patrimonio">
                  <td class="fw-bold">Patrimônio (R$)</td>
                  <td
                     v-for="cel in dadosAnuais.patrimonio.meses"
                     :key="cel.mes"
                     class="text-end"
                     :class="cel.possuiDados ? 'text-light' : 'text-muted'"
                  >
                     {{ cel.possuiDados ? formatarNumero(cel.valor, 2) : '-' }}
                  </td>
                  <td class="text-end fw-bold text-warning">
                     {{ formatarNumero(dadosAnuais.patrimonio.total, 2) }}
                  </td>
                  <td class="text-end text-light">
                     {{ formatarNumero(dadosAnuais.patrimonio.mediaMensal, 2) }}
                  </td>
                  <td class="text-end text-muted">-</td>
               </tr>
            </tbody>
         </table>
      </div>

      <div class="grafico-card">
         <h5 class="grafico-titulo">Investimentos {{ anoSelecionado }}</h5>
         <div class="grafico-container">
            <canvas ref="canvasGrafico"></canvas>
         </div>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
   import {
      BarController,
      BarElement,
      CategoryScale,
      Chart,
      ChartDataset,
      Legend,
      LinearScale,
      LineController,
      LineElement,
      PointElement,
      Tooltip
   } from "chart.js";
   import { useStore } from "../../store/index.ts";
   import { formatarNumero, formatarPercentual } from "../../services/calculos.ts";
   import {
      calcularRentabilidadeAnual,
      NOMES_MESES,
      obterAnosDisponiveis
   } from "../../utils/rentabilidadeAnual.ts";

   Chart.register(
      BarController,
      BarElement,
      LineController,
      LineElement,
      PointElement,
      CategoryScale,
      LinearScale,
      Legend,
      Tooltip
   );

   const PALETA_CORES = [
      "#4e79a7",
      "#f28e2b",
      "#e15759",
      "#76b7b2",
      "#59a14f",
      "#edc948",
      "#b07aa1",
      "#ff9da7",
      "#9c755f",
      "#bab0ac"
   ];

   export default defineComponent({
      name: "DashboardRentabilidadeAnual",
      setup() {
         const store = useStore();
         const canvasGrafico = ref<HTMLCanvasElement | null>(null);
         let chartInstancia: Chart | null = null;

         const idUsuario = computed(() => store.state.login.usuario?.id || 0);

         const anosDisponiveis = computed(() =>
            obterAnosDisponiveis(
               idUsuario.value,
               store.state.investimento.investimentos || [],
               store.state.movimento.movimentos || [],
               store.state.historicoPreco.historicoPrecos || [],
               store.state.saldoCorretora.lancamentos || []
            )
         );

         const anoSelecionado = ref<number>(new Date().getFullYear());

         watch(
            anosDisponiveis,
            (anos) => {
               if (anos.length > 0 && !anos.includes(anoSelecionado.value)) {
                  anoSelecionado.value = anos[0];
               }
            },
            { immediate: true }
         );

         const dadosAnuais = computed(() =>
            calcularRentabilidadeAnual({
               ano: anoSelecionado.value,
               idUsuario: idUsuario.value,
               corretoras: store.state.corretora.corretoras || [],
               investimentos: store.state.investimento.investimentos || [],
               movimentos: store.state.movimento.movimentos || [],
               historicoPrecos: store.state.historicoPreco.historicoPrecos || [],
               historicoCotacoes: store.state.historicoPreco.historicoCotacoes || [],
               moedas: store.state.moeda.moedas || [],
               lancamentosSaldo: store.state.saldoCorretora.lancamentos || []
            })
         );

         const classeValor = (valor: number): string => {
            let classe = "";
            if (valor > 0) {
               classe = "text-success";
            } else if (valor < 0) {
               classe = "text-danger";
            }
            return classe;
         };

         const larguraBarra = (valor: number): string => {
            const max = dadosAnuais.value.maxAbsolutoTotalInstituicoes;
            const pct = max > 0 ? Math.min(100, Math.round((Math.abs(valor) / max) * 100)) : 0;
            return `${pct}%`;
         };

         const renderizarGrafico = (): void => {
            if (canvasGrafico.value) {
               if (chartInstancia) {
                  chartInstancia.destroy();
                  chartInstancia = null;
               }

               const labels = [...NOMES_MESES, "Total"];
               const datasets: ChartDataset<"bar" | "line", (number | null)[]>[] = [];

               dadosAnuais.value.instituicoes.forEach((inst, idx) => {
                  const cor = PALETA_CORES[idx % PALETA_CORES.length];
                  const valores = inst.meses.map((m) => (m.possuiDados ? m.valor : null));
                  valores.push(inst.total);

                  datasets.push({
                     type: "bar",
                     label: inst.nome,
                     data: valores,
                     backgroundColor: cor,
                     borderColor: cor,
                     borderWidth: 1,
                     yAxisID: "y",
                     order: 2
                  });
               });

               const serieCarteira = dadosAnuais.value.carteira.meses.map((m) =>
                  m.possuiDados ? m.valor : null
               );
               serieCarteira.push(dadosAnuais.value.carteira.total);

               datasets.push({
                  type: "line",
                  label: "Carteira",
                  data: serieCarteira,
                  borderColor: "#ffd966",
                  backgroundColor: "#ffd966",
                  borderWidth: 2.5,
                  pointRadius: 3,
                  tension: 0.2,
                  spanGaps: true,
                  yAxisID: "y",
                  order: 1
               });

               const seriePatrimonio = dadosAnuais.value.patrimonio.meses.map((m) =>
                  m.possuiDados ? m.valor : null
               );
               seriePatrimonio.push(dadosAnuais.value.patrimonio.total);

               datasets.push({
                  type: "line",
                  label: "Patrimônio",
                  data: seriePatrimonio,
                  borderColor: "#6ec6ff",
                  backgroundColor: "#6ec6ff",
                  borderWidth: 2.5,
                  pointRadius: 3,
                  tension: 0.2,
                  spanGaps: true,
                  yAxisID: "y1",
                  order: 0
               });

               chartInstancia = new Chart(canvasGrafico.value, {
                  type: "bar",
                  data: {
                     labels,
                     datasets
                  },
                  options: {
                     responsive: true,
                     maintainAspectRatio: false,
                     interaction: {
                        mode: "index",
                        intersect: false
                     },
                     plugins: {
                        legend: {
                           position: "bottom",
                           labels: {
                              color: "#e9ecef",
                              boxWidth: 14,
                              padding: 14
                           }
                        },
                        tooltip: {
                           callbacks: {
                              label: (ctx) => {
                                 const nome = ctx.dataset.label || "";
                                 const val = ctx.parsed.y;
                                 let texto = nome;
                                 if (val !== null && val !== undefined) {
                                    if (ctx.dataset.yAxisID === "y1") {
                                       texto = `${nome}: R$ ${formatarNumero(val, 2)}`;
                                    } else {
                                       texto = `${nome}: ${formatarPercentual(val)}`;
                                    }
                                 }
                                 return texto;
                              }
                           }
                        }
                     },
                     scales: {
                        x: {
                           ticks: { color: "#dee2e6" },
                           grid: { color: "rgba(255, 255, 255, 0.08)" }
                        },
                        y: {
                           type: "linear",
                           position: "left",
                           ticks: {
                              color: "#dee2e6",
                              callback: (val) => `${formatarNumero(Number(val), 2)}%`
                           },
                           grid: { color: "rgba(255, 255, 255, 0.1)" }
                        },
                        y1: {
                           type: "linear",
                           position: "right",
                           ticks: {
                              color: "#6ec6ff",
                              callback: (val) => `R$ ${formatarNumero(Number(val), 0)}`
                           },
                           grid: { drawOnChartArea: false }
                        }
                     }
                  }
               });
            }
         };

         onMounted(() => {
            renderizarGrafico();
         });

         watch(dadosAnuais, () => {
            renderizarGrafico();
         });

         onBeforeUnmount(() => {
            if (chartInstancia) {
               chartInstancia.destroy();
               chartInstancia = null;
            }
         });

         return {
            nomesMeses: NOMES_MESES,
            anosDisponiveis,
            anoSelecionado,
            dadosAnuais,
            canvasGrafico,
            classeValor,
            larguraBarra,
            formatarNumero,
            formatarPercentual
         };
      }
   });
</script>

<style scoped>
   .subtitulo {
      font-size: 1.05rem;
      font-weight: 600;
   }

   .seletor-ano {
      width: auto;
      min-width: 90px;
   }

   .tabela-bloco {
      border: 1px solid #666;
      border-radius: 6px;
   }

   .tabela-anual {
      font-size: 0.82rem;
      white-space: nowrap;
   }

   .col-instituicao {
      min-width: 130px;
   }

   .col-total {
      min-width: 115px;
   }

   .data-bar-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      min-height: 20px;
   }

   .data-bar-eixo {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      pointer-events: none;
   }

   .data-bar-pos {
      margin-left: 50%;
      height: 70%;
      background-color: rgba(25, 135, 84, 0.35);
      border-left: 1px solid rgba(255, 255, 255, 0.35);
   }

   .data-bar-neg {
      margin-left: auto;
      margin-right: 50%;
      height: 70%;
      background-color: rgba(220, 53, 69, 0.35);
      border-right: 1px solid rgba(255, 255, 255, 0.35);
   }

   .data-bar-texto {
      position: relative;
      z-index: 1;
   }

   .linha-carteira td {
      background-color: #2f3b35;
      border-top: 2px solid #6c757d;
   }

   .linha-rendimento td {
      background-color: #2c353d;
   }

   .linha-patrimonio td {
      background-color: #262b30;
   }

   .grafico-card {
      background-color: #2b2b2b;
      border: 1px solid #666;
      border-radius: 6px;
      padding: 16px;
   }

   .grafico-titulo {
      text-align: center;
      font-size: 1rem;
      color: #e9ecef;
      margin-bottom: 12px;
   }

   .grafico-container {
      position: relative;
      height: 360px;
      width: 100%;
   }
</style>
