<template>
   <div class="kpi-consumo mt-4">
      <div class="grafico-card">
         <div class="d-flex justify-content-end align-items-center">
            <h5 class="grafico-titulo w-75 me-4">Controle de Consumo</h5>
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
   import { arredondar, formatarNumero } from "../../services/calculos.ts";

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

   const NOMES_MESES_CURTOS = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez"
   ];

   interface IMesReferencia {
      chave: string;
      rotulo: string;
   }

   const obterMesesDoAno = (ano: number): IMesReferencia[] => {
      const meses: IMesReferencia[] = [];

      for (let mes = 1; mes <= 12; mes++) {
         const chave = `${ano}-${String(mes).padStart(2, "0")}`;
         const rotulo = `${NOMES_MESES_CURTOS[mes - 1]}/${ano}`;
         meses.push({ chave, rotulo });
      }

      return meses;
   };

   const extrairChaveAnoMes = (dataValor: Date | string): string => {
      let chave = "";
      if (dataValor) {
         const d = dataValor instanceof Date ? dataValor : new Date(dataValor);
         if (!Number.isNaN(d.getTime())) {
            const ano = d.getFullYear();
            const mes = String(d.getMonth() + 1).padStart(2, "0");
            chave = `${ano}-${mes}`;
         }
      }
      return chave;
   };

   export default defineComponent({
      name: "DashboardControleConsumo",
      setup() {
         const store = useStore();
         const canvasGrafico = ref<HTMLCanvasElement | null>(null);
         let chartInstancia: Chart | null = null;
         const anoSelecionado = ref<number>(new Date().getFullYear());
         const anosDisponiveis : number[] = [];
         for(let a = anoSelecionado.value; a >= anoSelecionado.value - 5; a--) {
            anosDisponiveis.push(a);
         }

         const idUsuario = computed(() => store.state.login.usuario?.id || 0);

         const dadosGrafico = computed(() => {
            const meses = obterMesesDoAno(anoSelecionado.value);
            const chavesValidas = new Set(meses.map((m) => m.chave));
            const consumos = (store.state.consumo?.consumos || []).filter(
               (c) => c.idUsuario === idUsuario.value
            );
            const concessionarias = store.state.concessionaria?.concessionarias || [];

            const mapaPorConcessionaria = new Map<number, Map<string, number>>();
            const totalPorMes = new Map<string, number>();

            for (const c of consumos) {
               const chaveMes = extrairChaveAnoMes(c.proxima);
               if (chavesValidas.has(chaveMes)) {
                  const valor = c.fechado
                     ? (c.total || 0)
                     : (c.total > 0 ? c.total : (c.totalEstimado || 0));

                  let mapaMes = mapaPorConcessionaria.get(c.idConcessionaria);
                  if (!mapaMes) {
                     mapaMes = new Map<string, number>();
                     mapaPorConcessionaria.set(c.idConcessionaria, mapaMes);
                  }

                  mapaMes.set(chaveMes, arredondar((mapaMes.get(chaveMes) || 0) + valor, 2));
                  totalPorMes.set(chaveMes, arredondar((totalPorMes.get(chaveMes) || 0) + valor, 2));
               }
            }

            const seriesConcessionarias = concessionarias
               .filter((conc) => mapaPorConcessionaria.has(conc.id))
               .sort((a, b) => a.nome.localeCompare(b.nome))
               .map((conc) => {
                  const mapaMes = mapaPorConcessionaria.get(conc.id)!;
                  return {
                     nome: conc.nome,
                     valores: meses.map((m) => {
                        const v = mapaMes.get(m.chave);
                        return v !== undefined ? v : null;
                     })
                  };
               });

            const serieTotal = meses.map((m) => {
               const v = totalPorMes.get(m.chave);
               return v !== undefined ? v : null;
            });

            return {
               labels: meses.map((m) => m.rotulo),
               seriesConcessionarias,
               serieTotal
            };
         });

         const renderizarGrafico = (): void => {
            if (canvasGrafico.value) {
               if (chartInstancia) {
                  chartInstancia.destroy();
                  chartInstancia = null;
               }

               const datasets: ChartDataset<"bar" | "line", (number | null)[]>[] = [];

               dadosGrafico.value.seriesConcessionarias.forEach((serie, idx) => {
                  const cor = PALETA_CORES[idx % PALETA_CORES.length];
                  datasets.push({
                     type: "bar",
                     label: serie.nome,
                     data: serie.valores,
                     backgroundColor: cor,
                     borderColor: cor,
                     borderWidth: 1,
                     order: 2
                  });
               });

               datasets.push({
                  type: "line",
                  label: "Total",
                  data: dadosGrafico.value.serieTotal,
                  borderColor: "#6ec6ff",
                  backgroundColor: "#6ec6ff",
                  borderWidth: 2.5,
                  pointRadius: 3,
                  tension: 0.2,
                  spanGaps: true,
                  order: 1
               });

               chartInstancia = new Chart(canvasGrafico.value, {
                  type: "bar",
                  data: {
                     labels: dadosGrafico.value.labels,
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
                                    texto = `${nome}: R$ ${formatarNumero(val, 2)}`;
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
                           beginAtZero: true,
                           ticks: {
                              color: "#dee2e6",
                              callback: (val) => `R$ ${formatarNumero(Number(val), 2)}`
                           },
                           grid: { color: "rgba(255, 255, 255, 0.1)" }
                        }
                     }
                  }
               });
            }
         };

         onMounted(() => {
            renderizarGrafico();
         });

         watch(dadosGrafico, () => {
            renderizarGrafico();
         });

         onBeforeUnmount(() => {
            if (chartInstancia) {
               chartInstancia.destroy();
               chartInstancia = null;
            }
         });

         return {
            canvasGrafico,
            anoSelecionado,
            anosDisponiveis
         };
      }
   });
</script>

<style scoped>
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
