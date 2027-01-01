<template>
   <div v-if="usuario" class="principal">
      <header class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
         <TituloListas valor="Fatura de Cartão" />
         <div class="d-flex align-items-center gap-2">
            <label for="fatura-ano" class="form-label mb-0 small">Ano:</label>
            <select
               id="fatura-ano"
               class="form-select form-select-sm bg-dark text-light border-secondary seletor-ano"
               v-model.number="anoSelecionado"
            >
               <option v-for="ano in anosDisponiveis" :key="ano" :value="ano">{{ ano }}</option>
            </select>
            <button
               type="button"
               class="btn btn-sm btn-success"
               :disabled="cartoesUsuario.length === 0"
               @click="abrirNovoLancamento"
            >
               <i class="bi bi-plus-lg"></i> Novo Lançamento
            </button>
         </div>
      </header>

      <div v-if="cartoesUsuario.length === 0" class="alert alert-secondary">
         Nenhum cartão cadastrado para este usuário. Cadastre um cartão em <strong>Listas → Orçamento → Cartão</strong>.
      </div>

      <template v-else>
         <ul class="nav nav-tabs mb-3">
            <li v-for="c in cartoesUsuario" :key="c.id" class="nav-item">
               <button
                  type="button"
                  class="nav-link"
                  :class="{ active: c.id === idCartaoSelecionado }"
                  @click="idCartaoSelecionado = c.id"
               >
                  {{ c.nome }}
                  <span class="badge bg-secondary ms-1">Venc. {{ c.diaVencimento }}</span>
               </button>
            </li>
         </ul>

         <div class="table-responsive tabela-bloco">
            <table class="table table-dark table-bordered table-sm align-middle mb-0 tabela-fatura">
               <thead>
                  <tr>
                     <th class="col-desc">Descrição / Fornecedor</th>
                     <th v-for="mes in nomesMeses" :key="mes" class="text-end">{{ mes }}</th>
                     <th class="text-end">Total Anual</th>
                     <th class="text-center">Ações</th>
                  </tr>
               </thead>
               <tbody>
                  <tr class="linha-total">
                     <td class="fw-bold">Total da Fatura</td>
                     <td v-for="(tot, idx) in totaisMensais" :key="idx" class="text-end fw-bold text-warning">
                        {{ tot > 0 ? formatarNumero(tot, 2) : '-' }}
                     </td>
                     <td class="text-end fw-bold text-warning">{{ formatarNumero(totalAnualCartao, 2) }}</td>
                     <td></td>
                  </tr>

                  <tr class="linha-status">
                     <td class="small text-info">Status / Fatura</td>
                     <td v-for="m in 12" :key="m" class="text-center">
                        <button
                           v-if="obterFaturaMes(m)"
                           type="button"
                           class="btn btn-xs py-0 px-1"
                           :class="obterFaturaMes(m)?.pago ? 'btn-outline-success' : 'btn-outline-warning'"
                           @click="abrirEditarFatura(obterFaturaMes(m)!)"
                        >
                           {{ obterFaturaMes(m)?.pago ? 'Paga' : 'Aberta' }}
                        </button>
                        <span v-else class="text-muted small">-</span>
                     </td>
                     <td></td>
                     <td></td>
                  </tr>

                  <tr v-if="lancamentosDoAno.length === 0">
                     <td :colspan="15" class="text-center text-muted py-3">
                        Nenhum lançamento registrado para este cartão em {{ anoSelecionado }}.
                     </td>
                  </tr>

                  <tr v-for="item in lancamentosDoAno" :key="item.lancamento.id">
                     <td>
                        <div class="d-flex align-items-center justify-content-between gap-2">
                           <span>
                              {{ item.lancamento.descricao }}
                              <span v-if="item.lancamento.parcelado" class="badge bg-info text-dark ms-1">
                                 {{ item.lancamento.parcela }}/{{ item.lancamento.totalParcelas }}
                              </span>
                           </span>
                           <small v-if="item.nomeFornecedor" class="text-muted">{{ item.nomeFornecedor }}</small>
                        </div>
                     </td>
                     <td v-for="m in 12" :key="m" class="text-end">
                        <span
                           v-if="item.mes === m"
                           :class="item.lancamento.conferido ? 'text-success fw-semibold' : ''"
                        >
                           {{ formatarNumero(item.lancamento.valor, 2) }}
                        </span>
                        <span v-else class="text-muted"></span>
                     </td>
                     <td class="text-end fw-semibold">{{ formatarNumero(item.lancamento.valor, 2) }}</td>
                     <td class="text-center">
                        <div class="btn-group btn-group-sm">
                           <button
                              type="button"
                              class="btn"
                              :class="item.lancamento.conferido ? 'btn-success' : 'btn-outline-secondary'"
                              title="Marcar/desmarcar conferido"
                              @click="alternarConferido(item.lancamento)"
                           >
                              <i class="bi bi-check2"></i>
                           </button>
                           <button
                              type="button"
                              class="btn btn-outline-light"
                              title="Editar lançamento"
                              @click="abrirEditarLancamento(item.lancamento, item.mes)"
                           >
                              <i class="bi bi-pen"></i>
                           </button>
                           <button
                              type="button"
                              class="btn btn-outline-danger"
                              title="Excluir lançamento"
                              @click="excluirLancamento(item.lancamento)"
                           >
                              <i class="bi bi-trash"></i>
                           </button>
                        </div>
                     </td>
                  </tr>
               </tbody>
            </table>
         </div>
      </template>

      <ModalLancamentoCartao
         v-if="modalLancamentoAberto"
         :idCartaoPadrao="idCartaoSelecionado"
         :competenciaPadrao="competenciaEdicao"
         :registroEdicao="lancamentoEdicao"
         @fechar="modalLancamentoAberto = false"
         @salvar="salvarLancamento"
      />

      <ModalFaturaCartao
         v-if="modalFaturaAberto && faturaEdicao"
         :fatura="faturaEdicao"
         @fechar="modalFaturaAberto = false"
         @salvar="salvarFatura"
      />
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted, ref, watch } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoCartao,
      acaoFaturaCartao,
      acaoFornecedor,
      acaoLancamentoCartao,
      acaoMoeda
   } from "../store/actions.ts";
   import { IFaturaCartao } from "../interfaces/IFaturaCartao.ts";
   import { ILancamentoCartao } from "../interfaces/ILancamentoCartao.ts";
   import { arredondar, formatarNumero } from "../services/calculos.ts";
   import { mensagem } from "../services/funcoes.ts";
   import { NOMES_MESES } from "../utils/rentabilidadeAnual.ts";
   import TituloListas from "../components/TituloListas.vue";
   import ModalLancamentoCartao, { IDadosSalvarLancamento } from "../components/ModalLancamentoCartao.vue";
   import ModalFaturaCartao from "../components/ModalFaturaCartao.vue";

   export default defineComponent({
      name: "Fatura",
      components: {
         TituloListas,
         ModalLancamentoCartao,
         ModalFaturaCartao
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const idUsuario = computed(() => usuario.value?.id || 0);

         const anoSelecionado = ref(new Date().getFullYear());
         const idCartaoSelecionado = ref(0);
         const modalLancamentoAberto = ref(false);
         const lancamentoEdicao = ref<ILancamentoCartao | null>(null);
         const competenciaEdicao = ref("");
         const modalFaturaAberto = ref(false);
         const faturaEdicao = ref<IFaturaCartao | null>(null);

         const carregarDados = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoCartao.LISTA),
                  store.dispatch(acaoFaturaCartao.LISTA),
                  store.dispatch(acaoLancamentoCartao.LISTA),
                  store.dispatch(acaoFornecedor.LISTA),
                  store.dispatch(acaoMoeda.LISTA)
               ]);
            } catch (error) {
               console.error("Erro ao carregar faturas:", error);
               mensagem("Falha", "Erro ao carregar", "Não foi possível carregar os dados das faturas.");
            }
         };

         onMounted(() => {
            carregarDados();
         });

         const cartoesUsuario = computed(() =>
            (store.state.cartao?.cartoes || [])
               .filter((c) => c.idUsuario === idUsuario.value && c.ativo)
               .sort((a, b) => a.nome.localeCompare(b.nome))
         );

         watch(
            cartoesUsuario,
            (lista) => {
               if (lista.length > 0 && !lista.some((c) => c.id === idCartaoSelecionado.value)) {
                  idCartaoSelecionado.value = lista[0].id;
               }
            },
            { immediate: true }
         );

         const faturasUsuario = computed(() =>
            (store.state.faturaCartao?.faturas || []).filter((f) => f.idUsuario === idUsuario.value)
         );

         const lancamentosUsuario = computed(() =>
            (store.state.lancamentoCartao?.lancamentos || []).filter((l) => l.idUsuario === idUsuario.value)
         );

         const anosDisponiveis = computed(() => {
            const anos = new Set<number>([new Date().getFullYear()]);
            for (const f of faturasUsuario.value) {
               if (f.vencimento && f.vencimento.length >= 4) {
                  const a = Number(f.vencimento.slice(0, 4));
                  if (Number.isFinite(a)) {
                     anos.add(a);
                  }
               }
            }
            return Array.from(anos).sort((a, b) => b - a);
         });

         const faturasCartaoAno = computed(() => {
            const prefixo = `${anoSelecionado.value}-`;
            return faturasUsuario.value.filter(
               (f) => f.idCartao === idCartaoSelecionado.value && f.vencimento.startsWith(prefixo)
            );
         });

         const obterFaturaMes = (mes: number): IFaturaCartao | undefined => {
            const prefixo = `${anoSelecionado.value}-${String(mes).padStart(2, "0")}`;
            return faturasCartaoAno.value.find((f) => f.vencimento.startsWith(prefixo));
         };

         const lancamentosDoAno = computed(() => {
            const mapaFaturaMes = new Map<number, number>();
            for (const f of faturasCartaoAno.value) {
               const m = Number(f.vencimento.slice(5, 7));
               mapaFaturaMes.set(f.id, m);
            }

            const fornecedores = store.state.fornecedor?.fornecedores || [];

            return lancamentosUsuario.value
               .filter((l) => mapaFaturaMes.has(l.idFatura))
               .map((l) => {
                  const forn = l.idFornecedor ? fornecedores.find((f) => f.id === l.idFornecedor) : undefined;
                  return {
                     lancamento: l,
                     mes: mapaFaturaMes.get(l.idFatura) || 1,
                     nomeFornecedor: forn ? forn.nome : ""
                  };
               });
         });

         const totaisMensais = computed(() => {
            const totais = Array(12).fill(0);
            for (const item of lancamentosDoAno.value) {
               totais[item.mes - 1] = arredondar(totais[item.mes - 1] + item.lancamento.valor, 2);
            }
            return totais;
         });

         const totalAnualCartao = computed(() => {
            let soma = 0;
            for (const v of totaisMensais.value) {
               soma = arredondar(soma + v, 2);
            }
            return soma;
         });

         const garantirFaturaCompetencia = async (idCartao: number, competencia: string): Promise<IFaturaCartao | null> => {
            let fatura = faturasUsuario.value.find(
               (f) => f.idCartao === idCartao && f.vencimento.startsWith(competencia)
            );

            if (!fatura) {
               const cartao = cartoesUsuario.value.find((c) => c.id === idCartao);
               const dia = String(cartao?.diaVencimento || 10).padStart(2, "0");
               const nova: IFaturaCartao = {
                  id: 0,
                  idUsuario: idUsuario.value,
                  idCartao,
                  vencimento: `${competencia}-${dia}`,
                  dataPagamento: "",
                  valor: 0,
                  valorConferido: 0,
                  valorPago: 0,
                  multa: 0,
                  pago: false
               };
               await store.dispatch(acaoFaturaCartao.ADICIONA, nova);
               fatura = (store.state.faturaCartao?.faturas || []).find(
                  (f) => f.idUsuario === idUsuario.value && f.idCartao === idCartao && f.vencimento.startsWith(competencia)
               );
            }

            return fatura || null;
         };

         const recalcularValorFatura = async (idFatura: number): Promise<void> => {
            const fatura = (store.state.faturaCartao?.faturas || []).find((f) => f.id === idFatura);
            if (fatura) {
               const lancs = (store.state.lancamentoCartao?.lancamentos || []).filter((l) => l.idFatura === idFatura);
               let total = 0;
               let conferido = 0;
               for (const l of lancs) {
                  total = arredondar(total + l.valor, 2);
                  if (l.conferido) {
                     conferido = arredondar(conferido + l.valor, 2);
                  }
               }
               await store.dispatch(acaoFaturaCartao.ALTERA, {
                  ...fatura,
                  valor: total,
                  valorConferido: conferido
               });
            }
         };

         const somarMesesCompetencia = (competencia: string, offset: number): string => {
            const [anoStr, mesStr] = competencia.split("-");
            const data = new Date(Number(anoStr), Number(mesStr) - 1 + offset, 1);
            const ano = data.getFullYear();
            const mes = String(data.getMonth() + 1).padStart(2, "0");
            return `${ano}-${mes}`;
         };

         const abrirNovoLancamento = (): void => {
            lancamentoEdicao.value = null;
            competenciaEdicao.value = `${anoSelecionado.value}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
            modalLancamentoAberto.value = true;
         };

         const abrirEditarLancamento = (lanc: ILancamentoCartao, mes: number): void => {
            lancamentoEdicao.value = { ...lanc };
            competenciaEdicao.value = `${anoSelecionado.value}-${String(mes).padStart(2, "0")}`;
            modalLancamentoAberto.value = true;
         };

         const salvarLancamento = async (payload: IDadosSalvarLancamento): Promise<void> => {
            if (payload.idEdicao) {
               const atualizado: ILancamentoCartao = {
                  ...payload.lancamento,
                  id: payload.idEdicao
               };
               const ok = await store.dispatch(acaoLancamentoCartao.ALTERA, atualizado);
               if (ok) {
                  await recalcularValorFatura(atualizado.idFatura);
                  mensagem("Sucesso", "Lançamento atualizado", "O lançamento e a fatura foram atualizados.");
                  modalLancamentoAberto.value = false;
               } else {
                  mensagem("Falha", "Erro ao atualizar", "Não foi possível atualizar o lançamento.");
               }
            } else {
               const totalParcelas = payload.lancamento.parcelado && payload.lancamento.totalParcelas
                  ? payload.lancamento.totalParcelas
                  : 1;

               for (let p = 0; p < totalParcelas; p++) {
                  const comp = somarMesesCompetencia(payload.competencia, p);
                  const fatura = await garantirFaturaCompetencia(payload.idCartao, comp);
                  if (fatura) {
                     const novo: ILancamentoCartao = {
                        ...payload.lancamento,
                        id: 0,
                        idFatura: fatura.id,
                        parcela: payload.lancamento.parcelado ? p + 1 : null
                     };
                     await store.dispatch(acaoLancamentoCartao.ADICIONA, novo);
                     await recalcularValorFatura(fatura.id);
                  }
               }

               mensagem("Sucesso", "Lançamento registrado", "Lançamento(s) adicionado(s) à fatura.");
               modalLancamentoAberto.value = false;
            }
         };

         const alternarConferido = async (lanc: ILancamentoCartao): Promise<void> => {
            const atualizado: ILancamentoCartao = { ...lanc, conferido: !lanc.conferido };
            const ok = await store.dispatch(acaoLancamentoCartao.ALTERA, atualizado);
            if (ok) {
               await recalcularValorFatura(atualizado.idFatura);
            }
         };

         const excluirLancamento = async (lanc: ILancamentoCartao): Promise<void> => {
            if (window.confirm("Deseja realmente excluir este lançamento?")) {
               const ok = await store.dispatch(acaoLancamentoCartao.EXCLUI, lanc.id);
               if (ok) {
                  await recalcularValorFatura(lanc.idFatura);
                  mensagem("Sucesso", "Lançamento excluído", "Fatura recalculada.");
               } else {
                  mensagem("Falha", "Erro ao excluir", "Não foi possível excluir o lançamento.");
               }
            }
         };

         const abrirEditarFatura = (fatura: IFaturaCartao): void => {
            faturaEdicao.value = { ...fatura };
            modalFaturaAberto.value = true;
         };

         const salvarFatura = async (faturaAtualizada: IFaturaCartao): Promise<void> => {
            const ok = await store.dispatch(acaoFaturaCartao.ALTERA, faturaAtualizada);
            if (ok) {
               mensagem("Sucesso", "Fatura atualizada", "Dados da fatura salvos com sucesso.");
               modalFaturaAberto.value = false;
            } else {
               mensagem("Falha", "Erro ao salvar fatura", "Não foi possível salvar a fatura.");
            }
         };

         return {
            usuario,
            nomesMeses: NOMES_MESES,
            anoSelecionado,
            anosDisponiveis,
            cartoesUsuario,
            idCartaoSelecionado,
            lancamentosDoAno,
            totaisMensais,
            totalAnualCartao,
            modalLancamentoAberto,
            lancamentoEdicao,
            competenciaEdicao,
            modalFaturaAberto,
            faturaEdicao,
            obterFaturaMes,
            formatarNumero,
            abrirNovoLancamento,
            abrirEditarLancamento,
            salvarLancamento,
            alternarConferido,
            excluirLancamento,
            abrirEditarFatura,
            salvarFatura
         };
      }
   });
</script>

<style scoped>
   .seletor-ano {
      width: auto;
      min-width: 90px;
   }

   .nav-tabs .nav-link {
      color: #ccc;
      background: #2b2b2b;
      border-color: #555;
      margin-right: 4px;
   }

   .nav-tabs .nav-link.active {
      color: #fff;
      background: #333;
      border-color: #777 #777 #333;
      font-weight: 600;
   }

   .tabela-bloco {
      border: 1px solid #666;
      border-radius: 6px;
   }

   .tabela-fatura {
      font-size: 0.82rem;
      white-space: nowrap;
   }

   .col-desc {
      min-width: 220px;
   }

   .linha-total td {
      background-color: #3a3322;
   }

   .linha-status td {
      background-color: #262b30;
   }
</style>
