<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa modal-largo">
         <div class="modal-cabecalho">
            <h3>Caixa das Corretoras e Bancos</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <ul class="nav nav-tabs mb-3">
            <li class="nav-item active">
               {{ titulo }}
            </li>
         </ul>

         <form v-if="abaInicial === 'Rendimento'" @submit.prevent="salvarRendimento">
            <div class="row g-3 mb-3">
               <div class="col-md-4">
                  <label for="rd-corretora" class="form-label">Corretora / Banco:</label>
                  <select id="rd-corretora" class="form-select" v-model.number="formRendimento.idCorretora" required>
                     <option :value="0">Selecione</option>
                     <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="rd-papel" class="form-label">Papel:</label>
                  <select 
                     id="rd-papel" 
                     class="form-select" 
                     v-model.number="formRendimento.idPapel" 
                     :disabled="!formRendimento.idCorretora"
                     required
                  >
                     <option :value="0">
                        {{
                           !formRendimento.idCorretora
                              ? "Selecione uma corretora primeiro"
                              : papeisDaCorretora.length === 0
                                 ? "Nenhum papel nesta corretora"
                                 : "Selecione o papel..."
                        }}
                     </option>
                     <option v-for="p in papeisDaCorretora" :key="p.id" :value="p.id">{{ p.nome }}</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="rd-moeda" class="form-label">Moeda:</label>
                  <select 
                     id="rd-moeda" 
                     class="form-select" 
                     v-model.number="formRendimento.idMoeda" 
                     :disabled="!formRendimento.idCorretora"
                     required
                  >
                     <option :value="0">
                        {{
                           !formRendimento.idCorretora
                              ? "Selecione uma corretora primeiro"
                              : moedasDaCorretora.length === 0
                                 ? "Nenhuma moeda nesta corretora"
                                 : "Selecione a moeda..."
                        }}
                     </option>
                     <option v-for="m in moedasDaCorretora" :key="m.id" :value="m.id">{{ m.nome }}</option>
                  </select>
               </div>
            </div>
            <div class="row g-3 mb-3">
               <div class="col-md-3">
                  <label for="rd-data" class="form-label">Data:</label>
                  <input id="rd-data" type="date" class="form-control" v-model="formRendimento.data" required />
               </div>
               <div class="col-md-3">
                  <label for="rd-valor" class="form-label">Valor:</label>
                  <CampoDecimal
                     id="rd-valor"
                     :step="0.01"
                     :min="0.01"
                     v-model="formRendimento.valor"
                     required
                  />
               </div>
               <div class="col-md-6">
                  <label for="rd-desc" class="form-label">Descrição:</label>
                  <input
                     id="rd-desc"
                     type="text"
                     class="form-control"
                     v-model="formRendimento.descricao"
                     placeholder="Ex.: Dividendos / Rendimento FII / JCP"
                  />
               </div>
            </div>
            <div class="modal-rodape">
               <button type="submit" class="btn btn-success">Registrar</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
            </div>
         </form>

         <form v-else-if="abaInicial === 'Aporte'" @submit.prevent="salvarAporte">
            <div class="row g-3 mb-3">
               <div class="col-md-4">
                  <label for="cx-tipo" class="form-label">Tipo:</label>
                  <select id="cx-tipo" class="form-select" v-model="formAporte.tipo" required>
                     <option value="APORTE">Aporte Manual (+)</option>
                     <option value="RETIRADA">Retirada Manual (-)</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="cx-corretora" class="form-label">Corretora / Banco:</label>
                  <select id="cx-corretora" class="form-select" v-model.number="formAporte.idCorretora" required>
                     <option :value="0">Selecione</option>
                     <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="cx-moeda" class="form-label">Moeda:</label>
                  <select id="cx-moeda" class="form-select" v-model.number="formAporte.idMoeda" required>
                     <option :value="0">Selecione</option>
                     <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
                  </select>
               </div>
            </div>
            <div class="row g-3 mb-3">
               <div class="col-md-3">
                  <label for="cx-data" class="form-label">Data:</label>
                  <input id="cx-data" type="date" class="form-control" v-model="formAporte.data" required />
               </div>
               <div class="col-md-3">
                  <label for="cx-valor" class="form-label">Valor:</label>
                  <CampoDecimal
                     id="cx-valor"
                     :step="0.01"
                     :min="0.01"
                     v-model="formAporte.valor"
                     required
                  />
               </div>
               <div class="col-md-6">
                  <label for="cx-desc" class="form-label">Descrição:</label>
                  <input
                     id="cx-desc"
                     type="text"
                     class="form-control"
                     v-model="formAporte.descricao"
                     placeholder="Ex.: Aporte mensal / Saque"
                  />
               </div>
            </div>
            <div class="modal-rodape">
               <button type="submit" class="btn btn-success">Registrar</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
            </div>
         </form>

         <form v-else-if="abaInicial === 'Transferência'" @submit.prevent="salvarTransferencia">
            <div class="row g-3 mb-3">
               <div class="col-md-4">
                  <label for="tr-origem" class="form-label">Corretora / Banco Origem:</label>
                  <select id="tr-origem" class="form-select" v-model.number="formTransf.idCorretoraOrigem" required>
                     <option :value="0">Selecione</option>
                     <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="tr-destino" class="form-label">Corretora / Banco Destino:</label>
                  <select id="tr-destino" class="form-select" v-model.number="formTransf.idCorretoraDestino" required>
                     <option :value="0">Selecione</option>
                     <option v-for="c in corretoras" :key="c.id" :value="c.id">{{ c.nome }}</option>
                  </select>
               </div>
               <div class="col-md-4">
                  <label for="tr-moeda" class="form-label">Moeda:</label>
                  <select id="tr-moeda" class="form-select" v-model.number="formTransf.idMoeda" required>
                     <option :value="0">Selecione</option>
                     <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
                  </select>
               </div>
            </div>
            <div class="row g-3 mb-3">
               <div class="col-md-3">
                  <label for="tr-data" class="form-label">Data:</label>
                  <input id="tr-data" type="date" class="form-control" v-model="formTransf.data" required />
               </div>
               <div class="col-md-3">
                  <label for="tr-valor" class="form-label">Valor:</label>
                  <CampoDecimal
                     id="tr-valor"
                     :step="0.01"
                     :min="0.01"
                     v-model="formTransf.valor"
                     required
                  />
               </div>
               <div class="col-md-6">
                  <label for="tr-desc" class="form-label">Descrição:</label>
                  <input
                     id="tr-desc"
                     type="text"
                     class="form-control"
                     v-model="formTransf.descricao"
                     placeholder="Ex.: TED para corretora"
                  />
               </div>
            </div>
            <div class="alert alert-secondary py-2 px-3 mb-3">
               Saldo atual na origem ({{ nomeMoedaTransf }}):
               <strong>{{ formatarNumero(saldoOrigem, 2) }}</strong>
            </div>
            <div class="modal-rodape">
               <button type="submit" class="btn btn-primary">Transferir</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Fechar</button>
            </div>
         </form>

         <div v-else>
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
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType, reactive, ref, watch } from "vue";
   import { useStore } from "../store/index.ts";
   import { ISaldoCorretora, TipoLancamentoSaldo, AbaSaldoCorretora, TITULO_ABAS_SALDO_CORRETORA, ABAS_SALDO_CORRETORA } from "../interfaces/ISaldoCorretora.ts";
   import { arredondar, formatarDataBR, formatarNumero, obterDataHoje } from "../services/calculos.ts";
   import { acaoSaldoCorretora } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";
   import CampoDecimal from "./CampoDecimal.vue";
   import { IPapel } from "../interfaces/IPapel.ts";
import { IGenerico } from "../interfaces/IGenerico.ts";

   export default defineComponent({
      name: "ModalSaldoCorretora",
      props: {
         abaInicial: {
            type: String as PropType<AbaSaldoCorretora>,
            default: 'aporte'
         }
      },
      components: {
         CampoDecimal
      },
      emits: ["fechar"],
      setup(props, { emit }) {
         const store = useStore();
         const usuario = computed(() => store.state.login.usuario);

         const titulo = TITULO_ABAS_SALDO_CORRETORA[ABAS_SALDO_CORRETORA.findIndex(it => it === props.abaInicial)];
         
         const filtroCorretora = ref(0);
         const filtroMoeda = ref(0);

         const corretoras = computed(() => store.state.corretora.corretoras || []);
         const moedas = computed(() => store.state.moeda.moedas || []);
         const lancamentos = computed(() => store.state.saldoCorretora.lancamentos || []);
         const investimentos = computed(() => store.state.investimento.investimentos || []);
         const papeis = computed(() => store.state.papel.papeis || []);

         const formAporte = reactive({
            tipo: 'APORTE' as 'APORTE' | 'RETIRADA',
            idCorretora: 0,
            idMoeda: 0,
            data: obterDataHoje(),
            valor: 0,
            descricao: ''
         });

         const formTransf = reactive({
            idCorretoraOrigem: 0,
            idCorretoraDestino: 0,
            idMoeda: 0,
            data: obterDataHoje(),
            valor: 0,
            descricao: ''
         });

         const formRendimento = reactive({
            idCorretora: 0,
            idPapel: 0,
            idMoeda: 0,
            tipo: 'DIVIDENDO',
            data: obterDataHoje(),
            valor: 0,
            descricao: ''
         });

         const papeisDaCorretora = computed<IPapel[]>(() => {
            const idCorretoraSelecionada = Number(formRendimento.idCorretora);
            let retorno : IPapel[] = [];

            if (idCorretoraSelecionada) {
               const idsPapeisUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idPapel);
               retorno.push(...papeis.value.filter((p) => idsPapeisUnicos.includes(p.id)));
            }

            return(retorno);
         });

         const moedasDaCorretora = computed<IGenerico[]>(() => {
            const idCorretoraSelecionada = Number(formRendimento.idCorretora);
            let retorno : IGenerico[] = [];

            if (idCorretoraSelecionada) {
               const idsMoedasUnicos = investimentos.value.filter(it => it.idCorretora === idCorretoraSelecionada).map(op => op.idMoeda);
               retorno.push(...moedas.value.filter((p) => idsMoedasUnicos.includes(p.id)));
            }

            return(retorno);
         });

         const nomeCorretora = (id: number): string => {
            const item = corretoras.value.find((c) => c.id === id);
            return item ? item.nome : "-";
         };

         const nomeMoeda = (id: number): string => {
            const item = moedas.value.find((m) => m.id === id);
            return item ? item.nome : "-";
         };

         const nomeMoedaTransf = computed(() => nomeMoeda(formTransf.idMoeda));

         const saldoOrigem = computed(() => {
            let soma = 0;
            if (formTransf.idCorretoraOrigem && formTransf.idMoeda) {
               for (const l of lancamentos.value) {
                  if (l.idCorretora === formTransf.idCorretoraOrigem && l.idMoeda === formTransf.idMoeda) {
                     soma = arredondar(soma + l.valor, 2);
                  }
               }
            }
            return soma;
         });

         const lancamentosFiltrados = computed(() =>
            lancamentos.value.filter((l) => {
               const okCorr = !filtroCorretora.value || l.idCorretora === filtroCorretora.value;
               const okMoeda = !filtroMoeda.value || l.idMoeda === filtroMoeda.value;
               return okCorr && okMoeda;
            })
         );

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

         const salvarAporte = async (): Promise<void> => {
            if (!formAporte.idCorretora || !formAporte.idMoeda || !formAporte.data || formAporte.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Informe corretora, moeda, data e valor maior que zero.");
            } else {
               const sinal = formAporte.tipo === 'APORTE' ? 1 : -1;
               const desc = formAporte.descricao.trim() !== ""
                  ? formAporte.descricao.trim()
                  : (formAporte.tipo === 'APORTE' ? 'Aporte manual' : 'Retirada manual');

               const ok = await store.dispatch(acaoSaldoCorretora.ADICIONA, {
                  idCorretora: formAporte.idCorretora,
                  idMoeda: formAporte.idMoeda,
                  idUsuario: usuario.value?.id,
                  data: formAporte.data,
                  tipo: formAporte.tipo,
                  valor: arredondar(formAporte.valor * sinal, 2),
                  descricao: desc
               });

               if (ok) {
                  mensagem("Sucesso", "Caixa atualizado", "Lançamento registrado com sucesso!");
                  formAporte.valor = 0;
                  formAporte.descricao = '';
               } else {
                  mensagem("Falha", "Erro ao lançar", "Não foi possível registrar o lançamento.");
               }
            }
         };

         const salvarRendimento = async () => {
            if (!formRendimento.idCorretora || !formRendimento.idPapel || !formRendimento.idMoeda || !formRendimento.data || formRendimento.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Informe corretora, papel, moeda, data e valor maior que zero.");
            } else {
               const desc = formRendimento.descricao.trim() !== ""
                  ? formRendimento.descricao.trim()
                  : 'Rendimento';

               const ok = await store.dispatch(acaoSaldoCorretora.ADICIONA, {
                  idCorretora: formRendimento.idCorretora,
                  idPapel: formRendimento.idPapel,
                  idMoeda: formRendimento.idMoeda,
                  idUsuario: usuario.value?.id,
                  tipo: formRendimento.tipo,
                  data: formRendimento.data,
                  valor: arredondar(formRendimento.valor, 2),
                  descricao: desc
               });

               if (ok) {
                  mensagem("Sucesso", "Caixa atualizado", "Rendimento registrado com sucesso!");
                  formRendimento.valor = 0;
                  formRendimento.descricao = '';
               } else {
                  mensagem("Falha", "Erro ao lançar", "Não foi possível registrar o rendimento.");
               }
            }
         };

         const salvarTransferencia = async (): Promise<void> => {
            if (!formTransf.idCorretoraOrigem || !formTransf.idCorretoraDestino || !formTransf.idMoeda || !formTransf.data || formTransf.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Preencha origem, destino, moeda, data e valor.");
            } else {
               const res = await store.dispatch(acaoSaldoCorretora.TRANSFERIR, { ...formTransf });
               if (res.sucesso) {
                  mensagem("Sucesso", "Transferência realizada", "Saldos de origem e destino atualizados!");
                  formTransf.valor = 0;
                  formTransf.descricao = '';
               } else if (res.bloqueado) {
                  mensagem("Atenção", "Transferência inválida", res.mensagem || "Verifique os dados informados.");
               } else {
                  mensagem("Falha", "Erro na transferência", res.mensagem || "Erro ao transferir.");
               }
            }
         };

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

         watch(
            () => formRendimento.idCorretora,
            (novaCorretora) => {
               formRendimento.idPapel = (novaCorretora && papeisDaCorretora.value.length === 1
                                          ? papeisDaCorretora.value[0].id
                                          : 0
                                       );
               formRendimento.idMoeda = (novaCorretora && moedasDaCorretora.value.length === 1
                                          ? moedasDaCorretora.value[0].id
                                          : 0
                                       );
            }
         );

         watch(
            () => formRendimento.idPapel,
            (novoPapel) => {
               if (novoPapel && formRendimento.idCorretora) {
                  const inv = investimentos.value.find(
                     (it) => it.idCorretora === Number(formRendimento.idCorretora) && it.idPapel === Number(novoPapel)
                  );
                  if (inv?.idMoeda) {
                     formRendimento.idMoeda = inv.idMoeda;
                  }
               }
            }
         );

         return {
            titulo,
            filtroCorretora,
            filtroMoeda,
            corretoras,
            moedas,
            moedasDaCorretora,
            papeisDaCorretora,
            formAporte,
            formTransf,
            formRendimento,
            nomeMoedaTransf,
            saldoOrigem,
            lancamentosFiltrados,
            nomeCorretora,
            nomeMoeda,
            labelTipo,
            formatarDataBR,
            formatarNumero,
            fechar,
            salvarAporte,
            salvarTransferencia,
            salvarRendimento,
            excluirLancamento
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
      max-width: 880px;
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

   .nav-tabs .nav-link {
      color: #ccc;
      background: transparent;
      border-color: transparent;
   }

   .nav-tabs .nav-link.active {
      color: #fff;
      background: #444;
      border-color: #555 #555 #444;
   }

   .tabela-scroll {
      max-height: 330px;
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
