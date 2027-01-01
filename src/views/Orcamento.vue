<template>
   <div v-if="usuario" class="principal">
      <header class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
         <TituloListas valor="Orçamento (Situação)" />
         <div class="d-flex align-items-center gap-2">
            <label for="orc-ano" class="form-label mb-0 small">Ano:</label>
            <select
               id="orc-ano"
               class="form-select form-select-sm bg-dark text-light border-secondary seletor-ano"
               v-model.number="anoSelecionado"
            >
               <option v-for="ano in anosDisponiveis" :key="ano" :value="ano">{{ ano }}</option>
            </select>
            <button type="button" class="btn btn-sm btn-success" @click="abrirNovoItem">
               <i class="bi bi-plus-lg"></i> Novo Item
            </button>
         </div>
      </header>

      <div class="table-responsive tabela-bloco">
         <table class="table table-dark table-bordered table-sm align-middle mb-0 tabela-orcamento">
            <thead>
               <tr>
                  <th class="text-center">Dia</th>
                  <th class="col-desc">Descrição / Favorecido</th>
                  <th v-for="mes in nomesMeses" :key="mes" class="text-end">{{ mes }}</th>
                  <th class="text-end">Total Anual</th>
                  <th class="text-center">Ações</th>
               </tr>
            </thead>
            <tbody>
               <tr class="secao-receita">
                  <td colspan="2" class="fw-bold">RECEITAS (+)</td>
                  <td v-for="(tot, idx) in totaisReceitas" :key="idx" class="text-end fw-bold">
                     {{ formatarNumero(tot, 2) }}
                  </td>
                  <td class="text-end fw-bold">{{ formatarNumero(somaLista(totaisReceitas), 2) }}</td>
                  <td></td>
               </tr>
               <tr class="linha-mes-anterior">
                  <td class="text-center text-muted">-</td>
                  <td class="fst-italic">Mês anterior (sobra)</td>
                  <td
                     v-for="(val, idx) in sobrasMesAnterior"
                     :key="idx"
                     class="text-end"
                     :class="val >= 0 ? 'text-success' : 'text-danger'"
                  >
                     {{ val !== 0 ? formatarNumero(val, 2) : '-' }}
                  </td>
                  <td class="text-end text-muted">-</td>
                  <td></td>
               </tr>
               <tr v-for="item in itensReceita" :key="item.id">
                  <td class="text-center">{{ item.dia }}</td>
                  <td>{{ item.descricao }}</td>
                  <td
                     v-for="m in 12"
                     :key="m"
                     class="text-end celula-editavel"
                     :class="ehConferido(item, m) ? 'text-success fw-semibold' : ''"
                     @click="abrirEdicaoCelula(item, m)"
                  >
                     {{ obterValorCelula(item, m) !== 0 ? formatarNumero(obterValorCelula(item, m), 2) : '-' }}
                  </td>
                  <td class="text-end fw-semibold">{{ formatarNumero(totalAnualItem(item), 2) }}</td>
                  <td class="text-center">
                     <div class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-outline-light" @click="abrirEditarItem(item)">
                           <i class="bi bi-pen"></i>
                        </button>
                        <button type="button" class="btn btn-outline-danger" @click="excluirItem(item)">
                           <i class="bi bi-trash"></i>
                        </button>
                     </div>
                  </td>
               </tr>

               <tr class="secao-cartao">
                  <td colspan="2" class="fw-bold">CARTÕES (-)</td>
                  <td v-for="(tot, idx) in totaisCartoes" :key="idx" class="text-end fw-bold">
                     {{ formatarNumero(tot, 2) }}
                  </td>
                  <td class="text-end fw-bold">{{ formatarNumero(somaLista(totaisCartoes), 2) }}</td>
                  <td></td>
               </tr>
               <tr v-for="c in linhasCartoes" :key="c.idCartao">
                  <td class="text-center">{{ c.diaVencimento }}</td>
                  <td>{{ c.nome }}</td>
                  <td v-for="(val, idx) in c.meses" :key="idx" class="text-end">
                     {{ val !== 0 ? formatarNumero(val, 2) : '-' }}
                  </td>
                  <td class="text-end fw-semibold">{{ formatarNumero(c.totalAnual, 2) }}</td>
                  <td></td>
               </tr>

               <tr class="secao-despesa">
                  <td colspan="2" class="fw-bold">DESPESAS (-)</td>
                  <td v-for="(tot, idx) in totaisDespesas" :key="idx" class="text-end fw-bold">
                     {{ formatarNumero(tot, 2) }}
                  </td>
                  <td class="text-end fw-bold">{{ formatarNumero(somaLista(totaisDespesas), 2) }}</td>
                  <td></td>
               </tr>
               <tr v-for="item in itensDespesa" :key="item.id">
                  <td class="text-center">{{ item.dia }}</td>
                  <td>{{ item.descricao }}</td>
                  <td
                     v-for="m in 12"
                     :key="m"
                     class="text-end celula-editavel"
                     :class="ehConferido(item, m) ? 'text-success fw-semibold' : ''"
                     @click="abrirEdicaoCelula(item, m)"
                  >
                     {{ obterValorCelula(item, m) !== 0 ? formatarNumero(obterValorCelula(item, m), 2) : '-' }}
                  </td>
                  <td class="text-end fw-semibold">{{ formatarNumero(totalAnualItem(item), 2) }}</td>
                  <td class="text-center">
                     <div class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-outline-light" @click="abrirEditarItem(item)">
                           <i class="bi bi-pen"></i>
                        </button>
                        <button type="button" class="btn btn-outline-danger" @click="excluirItem(item)">
                           <i class="bi bi-trash"></i>
                        </button>
                     </div>
                  </td>
               </tr>

               <tr class="secao-aporte">
                  <td colspan="2" class="fw-bold">INVESTIMENTOS / APORTES (-)</td>
                  <td v-for="(tot, idx) in totaisAportes" :key="idx" class="text-end fw-bold">
                     {{ formatarNumero(tot, 2) }}
                  </td>
                  <td class="text-end fw-bold">{{ formatarNumero(somaLista(totaisAportes), 2) }}</td>
                  <td></td>
               </tr>
               <tr v-for="item in itensAporte" :key="item.id">
                  <td class="text-center">{{ item.dia }}</td>
                  <td>{{ item.descricao }}</td>
                  <td
                     v-for="m in 12"
                     :key="m"
                     class="text-end celula-editavel"
                     :class="ehConferido(item, m) ? 'text-success fw-semibold' : ''"
                     @click="abrirEdicaoCelula(item, m)"
                  >
                     {{ obterValorCelula(item, m) !== 0 ? formatarNumero(obterValorCelula(item, m), 2) : '-' }}
                  </td>
                  <td class="text-end fw-semibold">{{ formatarNumero(totalAnualItem(item), 2) }}</td>
                  <td class="text-center">
                     <div class="btn-group btn-group-sm">
                        <button type="button" class="btn btn-outline-light" @click="abrirEditarItem(item)">
                           <i class="bi bi-pen"></i>
                        </button>
                        <button type="button" class="btn btn-outline-danger" @click="excluirItem(item)">
                           <i class="bi bi-trash"></i>
                        </button>
                     </div>
                  </td>
               </tr>

               <tr class="linha-total-geral">
                  <td colspan="2" class="fw-bold">Total Geral (Resultado)</td>
                  <td
                     v-for="(tot, idx) in totaisGerais"
                     :key="idx"
                     class="text-end fw-bold"
                     :class="tot >= 0 ? 'text-success' : 'text-danger'"
                  >
                     {{ formatarNumero(tot, 2) }}
                  </td>
                  <td
                     class="text-end fw-bold"
                     :class="resultadoAnual >= 0 ? 'text-success' : 'text-danger'"
                  >
                     {{ formatarNumero(resultadoAnual, 2) }}
                  </td>
                  <td></td>
               </tr>
            </tbody>
         </table>
      </div>

      <ModalItemOrcamento
         v-if="modalItemAberto"
         :registroEdicao="itemEdicao"
         @fechar="modalItemAberto = false"
         @salvar="salvarItem"
      />

      <div v-if="celulaEdicao" class="modal-overlay" @keydown.esc="celulaEdicao = null">
         <div class="modal-caixa">
            <div class="modal-cabecalho">
               <h3>{{ celulaEdicao.item.descricao }} — {{ nomesMeses[celulaEdicao.mes - 1] }}/{{ anoSelecionado }}</h3>
               <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="celulaEdicao = null"></button>
            </div>
            <form @submit.prevent="salvarCelula">
               <div class="mb-3">
                  <label for="cel-val" class="form-label">Valor Realizado (R$):</label>
                  <input
                     id="cel-val"
                     type="number"
                     step="0.01"
                     class="form-control"
                     v-model.number="celulaEdicao.valor"
                     required
                  />
               </div>
               <div class="form-check mb-3">
                  <input id="cel-conf" type="checkbox" class="form-check-input" v-model="celulaEdicao.conferido" />
                  <label for="cel-conf" class="form-check-label">Conferido / Pago</label>
               </div>
               <div class="modal-rodape">
                  <button type="submit" class="btn btn-primary">Salvar</button>
                  <button type="button" class="btn btn-secondary" @click="celulaEdicao = null">Cancelar</button>
               </div>
            </form>
         </div>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted, ref } from "vue";
   import { useStore } from "../store/index.ts";
   import {
      acaoCartao,
      acaoFaturaCartao,
      acaoFornecedor,
      acaoItemOrcamento
   } from "../store/actions.ts";
   import { IItemOrcamento } from "../interfaces/IItemOrcamento.ts";
   import { arredondar, formatarNumero } from "../services/calculos.ts";
   import { mensagem, notificarSalvamento } from "../services/funcoes.ts";
   import { NOMES_MESES } from "../utils/rentabilidadeAnual.ts";
   import TituloListas from "../components/TituloListas.vue";
   import ModalItemOrcamento from "../components/ModalItemOrcamento.vue";

   export default defineComponent({
      name: "Orcamento",
      components: {
         TituloListas,
         ModalItemOrcamento
      },
      setup() {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);
         const idUsuario = computed(() => usuario.value?.id || 0);

         const anoSelecionado = ref(new Date().getFullYear());
         const modalItemAberto = ref(false);
         const itemEdicao = ref<IItemOrcamento | null>(null);
         const celulaEdicao = ref<{ item: IItemOrcamento; mes: number; valor: number; conferido: boolean } | null>(null);

         const carregarDados = async (): Promise<void> => {
            try {
               await Promise.all([
                  store.dispatch(acaoItemOrcamento.LISTA),
                  store.dispatch(acaoCartao.LISTA),
                  store.dispatch(acaoFaturaCartao.LISTA),
                  store.dispatch(acaoFornecedor.LISTA)
               ]);
            } catch (error) {
               console.error("Erro ao carregar orçamento:", error);
               mensagem("Falha", "Erro ao carregar", "Não foi possível carregar os dados do orçamento.");
            }
         };

         onMounted(() => {
            carregarDados();
         });

         const itensUsuario = computed(() =>
            (store.state.itemOrcamento?.itens || []).filter((i) => i.idUsuario === idUsuario.value)
         );

         const itensReceita = computed(() => itensUsuario.value.filter((i) => i.tipo === "RECEITA"));
         const itensDespesa = computed(() => itensUsuario.value.filter((i) => i.tipo === "DESPESA"));
         const itensAporte = computed(() => itensUsuario.value.filter((i) => i.tipo === "APORTE"));

         const anosDisponiveis = computed(() => {
            const anos = new Set<number>([new Date().getFullYear()]);
            for (const item of itensUsuario.value) {
               if (item.dataInicio && item.dataInicio.length >= 4) {
                  const a = Number(item.dataInicio.slice(0, 4));
                  if (Number.isFinite(a)) {
                     anos.add(a);
                  }
               }
            }
            return Array.from(anos).sort((a, b) => b - a);
         });

         const itemAtivoNoMes = (item: IItemOrcamento, ano: number, mes: number): boolean => {
            const comp = `${ano}-${String(mes).padStart(2, "0")}`;
            const inicioComp = item.dataInicio ? item.dataInicio.slice(0, 7) : "";
            const fimComp = item.dataFim ? item.dataFim.slice(0, 7) : "";
            let ativo = true;

            if (inicioComp && comp < inicioComp) {
               ativo = false;
            } else if (fimComp && comp > fimComp) {
               ativo = false;
            } else if (item.periodicidade === "UNICA") {
               ativo = comp === inicioComp;
            } else if (item.periodicidade === "ANUAL") {
               ativo = inicioComp.slice(5, 7) === String(mes).padStart(2, "0");
            }

            return ativo;
         };

         const obterValorCelulaAno = (item: IItemOrcamento, ano: number, mes: number): number => {
            const chave = `${ano}-${String(mes).padStart(2, "0")}`;
            let valor = 0;

            if (item.realizados && item.realizados[chave] !== undefined) {
               valor = item.realizados[chave].valor;
            } else if (itemAtivoNoMes(item, ano, mes)) {
               valor = item.valorPadrao;
            }

            return arredondar(valor, 2);
         };

         const obterValorCelula = (item: IItemOrcamento, mes: number): number =>
            obterValorCelulaAno(item, anoSelecionado.value, mes);

         const ehConferido = (item: IItemOrcamento, mes: number): boolean => {
            const chave = `${anoSelecionado.value}-${String(mes).padStart(2, "0")}`;
            return !!(item.realizados && item.realizados[chave]?.conferido);
         };

         const totalAnualItem = (item: IItemOrcamento): number => {
            let soma = 0;
            for (let m = 1; m <= 12; m++) {
               soma = arredondar(soma + obterValorCelula(item, m), 2);
            }
            return soma;
         };

         const linhasCartoes = computed(() => {
            const cartoes = (store.state.cartao?.cartoes || [])
               .filter((c) => c.idUsuario === idUsuario.value && c.ativo)
               .sort((a, b) => a.nome.localeCompare(b.nome));
            const faturas = (store.state.faturaCartao?.faturas || []).filter((f) => f.idUsuario === idUsuario.value);

            return cartoes.map((c) => {
               const meses: number[] = [];
               let totalAnual = 0;
               for (let m = 1; m <= 12; m++) {
                  const prefixo = `${anoSelecionado.value}-${String(m).padStart(2, "0")}`;
                  const fat = faturas.find((f) => f.idCartao === c.id && f.vencimento.startsWith(prefixo));
                  const val = fat ? arredondar(fat.valor, 2) : 0;
                  meses.push(val);
                  totalAnual = arredondar(totalAnual + val, 2);
               }
               return {
                  idCartao: c.id,
                  nome: c.nome,
                  diaVencimento: c.diaVencimento,
                  meses,
                  totalAnual
               };
            });
         });

         const totaisCartoes = computed(() => {
            const totais = Array(12).fill(0);
            for (const c of linhasCartoes.value) {
               for (let i = 0; i < 12; i++) {
                  totais[i] = arredondar(totais[i] + c.meses[i], 2);
               }
            }
            return totais;
         });

         const calcularTotaisBloco = (itens: IItemOrcamento[]): number[] => {
            const totais = Array(12).fill(0);
            for (let m = 1; m <= 12; m++) {
               let soma = 0;
               for (const item of itens) {
                  soma = arredondar(soma + obterValorCelula(item, m), 2);
               }
               totais[m - 1] = soma;
            }
            return totais;
         };

         const totaisDespesas = computed(() => calcularTotaisBloco(itensDespesa.value));
         const totaisAportes = computed(() => calcularTotaisBloco(itensAporte.value));

         const fluxoMensal = computed(() => {
            const sobrasMesAnterior: number[] = Array(12).fill(0);
            const totaisReceitas: number[] = Array(12).fill(0);
            const totaisGerais: number[] = Array(12).fill(0);

            for (let m = 1; m <= 12; m++) {
               const idx = m - 1;
               const sobraAnterior = idx > 0 ? totaisGerais[idx - 1] : 0;
               sobrasMesAnterior[idx] = sobraAnterior;

               let recBase = 0;
               for (const item of itensReceita.value) {
                  recBase = arredondar(recBase + obterValorCelula(item, m), 2);
               }

               const recTotal = arredondar(recBase + sobraAnterior, 2);
               totaisReceitas[idx] = recTotal;

               const saidas = arredondar(
                  totaisCartoes.value[idx] + totaisDespesas.value[idx] + totaisAportes.value[idx],
                  2
               );
               totaisGerais[idx] = arredondar(recTotal - saidas, 2);
            }

            return {
               sobrasMesAnterior,
               totaisReceitas,
               totaisGerais
            };
         });

         const sobrasMesAnterior = computed(() => fluxoMensal.value.sobrasMesAnterior);
         const totaisReceitas = computed(() => fluxoMensal.value.totaisReceitas);
         const totaisGerais = computed(() => fluxoMensal.value.totaisGerais);

         const somaLista = (lista: number[]): number => {
            let soma = 0;
            for (const v of lista) {
               soma = arredondar(soma + v, 2);
            }
            return soma;
         };

         const resultadoAnual = computed(() => totaisGerais.value[11] || 0);

         const abrirNovoItem = (): void => {
            itemEdicao.value = null;
            modalItemAberto.value = true;
         };

         const abrirEditarItem = (item: IItemOrcamento): void => {
            itemEdicao.value = { ...item };
            modalItemAberto.value = true;
         };

         const salvarItem = async (item: IItemOrcamento): Promise<void> => {
            let ok = false;
            if (item.id) {
               ok = await store.dispatch(acaoItemOrcamento.ALTERA, item);
            } else {
               ok = await store.dispatch(acaoItemOrcamento.ADICIONA, item);
            }
            notificarSalvamento(ok, "item do orçamento", "o");
            if (ok) {
               modalItemAberto.value = false;
            }
         };

         const excluirItem = async (item: IItemOrcamento): Promise<void> => {
            if (window.confirm(`Deseja realmente excluir "${item.descricao}"?`)) {
               const ok = await store.dispatch(acaoItemOrcamento.EXCLUI, item.id);
               if (ok) {
                  mensagem("Sucesso", "Item excluído", "O item foi removido do orçamento.");
               } else {
                  mensagem("Falha", "Erro ao excluir", "Não foi possível excluir o item.");
               }
            }
         };

         const abrirEdicaoCelula = (item: IItemOrcamento, mes: number): void => {
            celulaEdicao.value = {
               item,
               mes,
               valor: obterValorCelula(item, mes),
               conferido: ehConferido(item, mes)
            };
         };

         const salvarCelula = async (): Promise<void> => {
            if (celulaEdicao.value) {
               const { item, mes, valor, conferido } = celulaEdicao.value;
               const chave = `${anoSelecionado.value}-${String(mes).padStart(2, "0")}`;
               const atualizado: IItemOrcamento = {
                  ...item,
                  realizados: {
                     ...(item.realizados || {}),
                     [chave]: {
                        valor: arredondar(valor, 2),
                        conferido
                     }
                  }
               };
               const ok = await store.dispatch(acaoItemOrcamento.ALTERA, atualizado);
               if (ok) {
                  celulaEdicao.value = null;
               } else {
                  mensagem("Falha", "Erro ao salvar", "Não foi possível atualizar o valor do mês.");
               }
            }
         };

         return {
            usuario,
            nomesMeses: NOMES_MESES,
            anoSelecionado,
            anosDisponiveis,
            itensReceita,
            itensDespesa,
            itensAporte,
            linhasCartoes,
            totaisCartoes,
            totaisDespesas,
            totaisAportes,
            sobrasMesAnterior,
            totaisReceitas,
            totaisGerais,
            resultadoAnual,
            modalItemAberto,
            itemEdicao,
            celulaEdicao,
            obterValorCelula,
            ehConferido,
            totalAnualItem,
            somaLista,
            formatarNumero,
            abrirNovoItem,
            abrirEditarItem,
            salvarItem,
            excluirItem,
            abrirEdicaoCelula,
            salvarCelula
         };
      }
   });
</script>

<style scoped>
   .seletor-ano {
      width: auto;
      min-width: 90px;
   }

   .tabela-bloco {
      border: 1px solid #666;
      border-radius: 6px;
   }

   .tabela-orcamento {
      font-size: 0.8rem;
      white-space: nowrap;
   }

   .col-desc {
      min-width: 190px;
   }

   .secao-receita td {
      background-color: #274432;
   }

   .secao-cartao td {
      background-color: #4b2b2b;
   }

   .secao-despesa td {
      background-color: #473d25;
   }

   .secao-aporte td {
      background-color: #283a4a;
   }

   .linha-mes-anterior td {
      background-color: #2a2f33;
   }

   .linha-total-geral td {
      background-color: #1f2428;
      border-top: 2px solid #adb5bd;
   }

   .celula-editavel {
      cursor: pointer;
   }

   .celula-editavel:hover {
      background-color: rgba(255, 255, 255, 0.1);
   }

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
      max-width: 420px;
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
      font-size: 1.1rem;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
   }
</style>
