<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>{{ registroEdicao?.id ? 'Editar Lançamento' : 'Novo Lançamento no Cartão' }}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <form @submit.prevent="salvar">
            <div class="row g-2 mb-3">
               <div class="col-md-6">
                  <label for="lc-cartao" class="form-label">Cartão:</label>
                  <select
                     id="lc-cartao"
                     class="form-select"
                     v-model.number="form.idCartao"
                     :disabled="!!registroEdicao?.id"
                     required
                  >
                     <option :value="0">Selecione um cartão</option>
                     <option v-for="c in cartoes" :key="c.id" :value="c.id">{{ c.nome }}</option>
                  </select>
               </div>
               <div class="col-md-6">
                  <label for="lc-comp" class="form-label">Competência da Fatura (Mês/Ano):</label>
                  <input
                     id="lc-comp"
                     type="month"
                     class="form-control"
                     v-model="form.competencia"
                     :disabled="!!registroEdicao?.id"
                     required
                  />
               </div>
            </div>

            <div class="row g-2 mb-3">
               <div class="col-md-4">
                  <label for="lc-data" class="form-label">Data da Compra:</label>
                  <input id="lc-data" type="date" class="form-control" v-model="form.data" required />
               </div>
               <div class="col-md-8">
                  <label for="lc-forn" class="form-label">Fornecedor (opcional):</label>
                  <select id="lc-forn" class="form-select" v-model="form.idFornecedor">
                     <option :value="null">Nenhum</option>
                     <option v-for="f in fornecedores" :key="f.id" :value="f.id">{{ f.nome }}</option>
                  </select>
               </div>
            </div>

            <div class="mb-3">
               <label for="lc-desc" class="form-label">Descrição:</label>
               <input id="lc-desc" type="text" class="form-control" v-model="form.descricao" required />
            </div>

            <div class="row g-2 mb-3">
               <div class="col-md-4">
                  <label for="lc-moeda" class="form-label">Moeda:</label>
                  <select id="lc-moeda" class="form-select" v-model.number="form.idMoeda" @change="aoMudarMoeda" required>
                     <option :value="0">Selecione</option>
                     <option v-for="m in moedas" :key="m.id" :value="m.id">{{ m.nome }}</option>
                  </select>
               </div>
               <div class="col-md-8 d-flex gap-2"  v-if="!ehReal">
                  <div class="col-md-6">
                     <label for="lc-vllocal" class="form-label">Valor Local:</label>
                     <CampoDecimal
                        id="lc-vllocal"
                        :step="0.01"
                        v-model.number="form.valorLocal"
                        @input="recalcularValor"
                        required
                     />
                  </div>
                  <div class="col-md-5">
                     <label for="lc-taxa" class="form-label">Taxa Conversão:</label>
                     <CampoDecimal
                        id="lc-taxa"
                        :step="0.0001"
                        v-model.number="form.taxaConversao"
                        @input="recalcularValor"
                        required
                     />
                  </div>
               </div>
            </div>

            <div class="row g-2 mb-3 align-items-end">
               <div class="col-md-4">
                  <label for="lc-valor" class="form-label">Valor (R$):</label>
                  <CampoDecimal
                     id="lc-valor"
                     :step="0.01"
                     v-model.number="form.valor"
                     required
                     :disabled="!ehReal"
                  />
               </div>
               <div class="col-md-4 ms-2" v-if="!registroEdicao?.id">
                  <div class="form-check">
                     <input id="lc-assinat" type="checkbox" class="form-check-input" v-model="form.assinatura" />
                     <label for="lc-assinat" class="form-check-label">Assinatura</label>
                  </div>

                  <div class="form-check">
                     <input id="lc-conf" type="checkbox" class="form-check-input" v-model="form.conferido" />
                     <label for="lc-conf" class="form-check-label">Conferido na fatura</label>
                  </div>
               </div>
            </div>
            <div class="row g-2 mb-3 align-items-end">
               <div class="col-md-4" v-if="!registroEdicao?.id">
                  <div class="form-check mb-2">
                     <input id="lc-parc" type="checkbox" class="form-check-input" v-model="form.parcelado" />
                     <label for="lc-parc" class="form-check-label">Compra Parcelada</label>
                  </div>
               </div>
               <div class="col-md-4" v-if="!registroEdicao?.id && form.parcelado">
                  <label for="lc-totparc" class="form-label">Nº de Parcelas:</label>
                  <input
                     id="lc-totparc"
                     type="number"
                     min="2"
                     max="60"
                     class="form-control text-end"
                     v-model.number="form.totalParcelas"
                     required
                  />
               </div>
            </div>

            <div class="modal-rodape">
               <button type="submit" class="btn btn-primary">Salvar</button>
               <button type="button" class="btn btn-secondary" @click="fechar">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { computed, defineComponent, PropType, reactive } from "vue";
   import { useStore } from "../../store/index.ts";
   import { ILancamentoCartao } from "../../interfaces/ILancamentoCartao.ts";
   import { arredondar, ehMoedaReal, obterDataHoje } from "../../services/calculos.ts";
   import { mensagem } from "../../services/funcoes.ts";
   import CampoDecimal from "../CampoDecimal.vue";

   export interface IDadosSalvarLancamento {
      idCartao: number;
      competencia: string;
      lancamento: Omit<ILancamentoCartao, "id">;
      idEdicao?: number;
   }

   export default defineComponent({
      name: "ModalLancamentoCartao",
      props: {
         idCartaoPadrao: {
            type: Number,
            default: 0
         },
         competenciaPadrao: {
            type: String,
            default: ""
         },
         registroEdicao: {
            type: Object as PropType<ILancamentoCartao | null>,
            default: null
         }
      },
      components: {
         CampoDecimal
      },
      emits: ["fechar", "salvar"],
      setup(props, { emit }) {
         const store = useStore();
         const idUsuario = computed(() => store.state.login.usuario?.id || 0);
         const cartoes = computed(() =>
            (store.state.cartao?.cartoes || []).filter((c) => c.idUsuario === idUsuario.value)
         );
         const fornecedores = computed(() => store.state.fornecedor?.fornecedores || []);
         const moedas = computed(() => store.state.moeda?.moedas || []);

         const moedaReal = moedas.value.find((m) => ehMoedaReal(m.nome));
         const hoje = obterDataHoje();

         const form = reactive({
            idCartao: props.idCartaoPadrao || (cartoes.value[0]?.id || 0),
            competencia: props.competenciaPadrao || hoje.slice(0, 7),
            data: props.registroEdicao?.data || hoje,
            idFornecedor: props.registroEdicao?.idFornecedor ?? null as number | null,
            descricao: props.registroEdicao?.descricao || "",
            idMoeda: props.registroEdicao?.idMoeda || (moedaReal?.id || moedas.value[0]?.id || 0),
            valorLocal: props.registroEdicao?.valorLocal || 0,
            taxaConversao: props.registroEdicao?.taxaConversao || 1,
            valor: props.registroEdicao?.valor || 0,
            assinatura: props.registroEdicao?.assinatura || false,
            parcelado: props.registroEdicao?.parcelado || false,
            totalParcelas: props.registroEdicao?.totalParcelas || 2,
            conferido: props.registroEdicao?.conferido || false
         });

         const ehReal = computed(() => {
            const m = moedas.value.find((item) => item.id === form.idMoeda);
            return m ? ehMoedaReal(m.nome) : true;
         });

         const aoMudarMoeda = (): void => {
            if (ehReal.value) {
               form.taxaConversao = 1;
            }
            recalcularValor();
         };

         const recalcularValor = (): void => {
            const taxa = ehReal.value ? 1 : (form.taxaConversao || 1);
            form.valor = arredondar((form.valorLocal || 0) * taxa, 2);
         };

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = (): void => {
            if (!form.idCartao || !form.competencia || !form.data || !form.descricao.trim() || form.valor <= 0) {
               mensagem("Atenção", "Campos obrigatórios", "Preencha cartão, competência, data, descrição e valor.");
            } else {
               const payload: IDadosSalvarLancamento = {
                  idCartao: form.idCartao,
                  competencia: form.competencia,
                  idEdicao: props.registroEdicao?.id,
                  lancamento: {
                     idUsuario: idUsuario.value,
                     idFatura: props.registroEdicao?.idFatura || 0,
                     idMoeda: form.idMoeda,
                     data: form.data,
                     idFornecedor: form.idFornecedor,
                     descricao: form.descricao.trim(),
                     valorLocal: arredondar(form.valorLocal, 2),
                     taxaConversao: ehReal.value ? 1 : arredondar(form.taxaConversao, 4),
                     valor: arredondar(form.valor, 2),
                     assinatura: form.assinatura,
                     parcelado: form.parcelado,
                     totalParcelas: form.parcelado ? form.totalParcelas : null,
                     parcela: props.registroEdicao?.parcela ?? (form.parcelado ? 1 : null),
                     conferido: form.conferido
                  }
               };
               emit("salvar", payload);
            }
         };

         return {
            cartoes,
            fornecedores,
            moedas,
            form,
            ehReal,
            aoMudarMoeda,
            recalcularValor,
            fechar,
            salvar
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
      width: 95%;
      max-width: 580px;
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

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
   }
</style>
