<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>{{ registroEdicao?.id ? 'Editar Item do Orçamento' : 'Novo Item do Orçamento' }}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <form @submit.prevent="salvar">
            <div class="row g-2 mb-3">
               <div class="col-md-6">
                  <label for="orc-tipo" class="form-label">Bloco / Tipo:</label>
                  <select id="orc-tipo" class="form-select" v-model="form.tipo" required>
                     <option value="RECEITA">Receita (+)</option>
                     <option value="DESPESA">Despesa (-)</option>
                     <option value="APORTE">Investimento / Aporte (-)</option>
                  </select>
               </div>
               <div class="col-md-6">
                  <label for="orc-per" class="form-label">Periodicidade:</label>
                  <select id="orc-per" class="form-select" v-model="form.periodicidade" required>
                     <option value="MENSAL">Mensal</option>
                     <option value="ANUAL">Anual</option>
                     <option value="UNICA">Única</option>
                  </select>
               </div>
            </div>

            <div class="mb-3">
               <label for="orc-desc" class="form-label">Descrição:</label>
               <input id="orc-desc" type="text" class="form-control" v-model="form.descricao" required />
            </div>

            <div class="row g-2 mb-3">
               <div class="col-md-6">
                  <label for="orc-forn" class="form-label">Favorecido / Fornecedor (opcional):</label>
                  <select id="orc-forn" class="form-select" v-model="form.idFornecedor">
                     <option :value="null">Nenhum</option>
                     <option v-for="f in fornecedores" :key="f.id" :value="f.id">{{ f.nome }}</option>
                  </select>
               </div>
               <div class="col-md-3">
                  <label for="orc-dia" class="form-label">Dia:</label>
                  <input id="orc-dia" type="number" min="1" max="31" class="form-control" v-model.number="form.dia" required />
               </div>
               <div class="col-md-3">
                  <label for="orc-val" class="form-label">Valor Padrão:</label>
                  <input
                     id="orc-val"
                     type="number"
                     step="0.01"
                     min="0"
                     class="form-control"
                     v-model.number="form.valorPadrao"
                     required
                  />
               </div>
            </div>

            <div class="row g-2 mb-3">
               <div class="col-md-6">
                  <label for="orc-ini" class="form-label">Data Início:</label>
                  <input id="orc-ini" type="date" class="form-control" v-model="form.dataInicio" required />
               </div>
               <div class="col-md-6">
                  <label for="orc-fim" class="form-label">Data Fim (opcional):</label>
                  <input id="orc-fim" type="date" class="form-control" v-model="form.dataFim" />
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
   import { IItemOrcamento, Periodicidade, TipoOrcamento } from "../../interfaces/IItemOrcamento.ts";
   import { arredondar, obterDataHoje } from "../../services/calculos.ts";
   import { mensagem } from "../../services/funcoes.ts";

   export default defineComponent({
      name: "ModalItemOrcamento",
      props: {
         registroEdicao: {
            type: Object as PropType<IItemOrcamento | null>,
            default: null
         }
      },
      emits: ["fechar", "salvar"],
      setup(props, { emit }) {
         const store = useStore();
         const idUsuario = computed(() => store.state.login.usuario?.id || 0);
         const fornecedores = computed(() => store.state.fornecedor?.fornecedores || []);

         const form = reactive({
            tipo: (props.registroEdicao?.tipo || "DESPESA") as TipoOrcamento,
            periodicidade: (props.registroEdicao?.periodicidade || "MENSAL") as Periodicidade,
            descricao: props.registroEdicao?.descricao || "",
            idFornecedor: props.registroEdicao?.idFornecedor ?? null as number | null,
            dia: props.registroEdicao?.dia || 1,
            valorPadrao: props.registroEdicao?.valorPadrao || 0,
            dataInicio: props.registroEdicao?.dataInicio || obterDataHoje(),
            dataFim: props.registroEdicao?.dataFim || ""
         });

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = (): void => {
            if (!form.descricao.trim() || !form.dataInicio || form.dia < 1 || form.dia > 31) {
               mensagem("Atenção", "Campos obrigatórios", "Preencha descrição, dia válido e data de início.");
            } else {
               const item: IItemOrcamento = {
                  id: props.registroEdicao?.id || 0,
                  idUsuario: props.registroEdicao?.idUsuario || idUsuario.value,
                  tipo: form.tipo,
                  idFornecedor: form.idFornecedor,
                  descricao: form.descricao.trim(),
                  dia: form.dia,
                  valorPadrao: arredondar(form.valorPadrao, 2),
                  periodicidade: form.periodicidade,
                  dataInicio: form.dataInicio,
                  dataFim: form.dataFim ? form.dataFim : null,
                  realizados: props.registroEdicao?.realizados ? { ...props.registroEdicao.realizados } : {}
               };
               emit("salvar", item);
            }
         };

         return {
            fornecedores,
            form,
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
      max-width: 560px;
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
