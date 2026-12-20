<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>{{ registroEdicao?.id ? 'Editar Investimento' : 'Novo Investimento' }}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>
         <form @submit.prevent="salvar">
            <div class="mb-3">
               <label for="inv-corretora" class="form-label">Corretora:</label>
               <select id="inv-corretora" class="form-select" v-model.number="form.idCorretora" required>
                  <option :value="0">Selecione uma corretora</option>
                  <option v-for="c in corretoras" :key="c.id" :value="c.id">
                     {{ c.nome }}
                  </option>
               </select>
            </div>
            <div class="mb-3">
               <label for="inv-papel" class="form-label">Papel:</label>
               <select id="inv-papel" class="form-select" v-model.number="form.idPapel" required>
                  <option :value="0">Selecione um papel</option>
                  <option v-for="p in papeis" :key="p.id" :value="p.id">
                     {{ p.nome }}
                  </option>
               </select>
            </div>
            <div class="mb-3">
               <label class="form-label">Tipo de Investimento:</label>
               <input type="text" class="form-control" :value="nomeTipoSelecionado" disabled />
            </div>
            <div class="mb-3">
               <label for="inv-moeda" class="form-label">Moeda de Manutenção:</label>
               <select id="inv-moeda" class="form-select" v-model.number="form.idMoeda" required>
                  <option :value="0">Selecione uma moeda</option>
                  <option v-for="m in moedas" :key="m.id" :value="m.id">
                     {{ m.nome }}
                  </option>
               </select>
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
   import { useStore } from "../store/index.ts";
   import { IInvestimento } from "../interfaces/IInvestimento.ts";
   import { ehMoedaReal } from "../services/calculos.ts";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ModalInvestimento",
      props: {
         registroEdicao: {
            type: Object as PropType<IInvestimento | null>,
            default: null
         }
      },
      emits: ["fechar", "salvar"],
      setup(props, { emit }) {
         const store = useStore();
         const corretoras = computed(() => store.state.corretora.corretoras || []);
         const papeis = computed(() => store.state.papel.papeis || []);
         const tipos = computed(() => store.state.tipoInvestimento.tipoInvestimentos || []);
         const moedas = computed(() => store.state.moeda.moedas || []);
         const investimentos = computed(() => store.state.investimento.investimentos || []);

         const form = reactive({
            idCorretora: props.registroEdicao?.idCorretora || 0,
            idPapel: props.registroEdicao?.idPapel || 0,
            idMoeda: props.registroEdicao?.idMoeda || 0
         });

         const papelSelecionado = computed(() =>
            papeis.value.find((p) => p.id === form.idPapel)
         );

         const idTipoInvestimento = computed(() => {
            let idTipo = 0;
            if (papelSelecionado.value) {
               const bruto = papelSelecionado.value.idTipoInvestimento as unknown;
               if (typeof bruto === 'number') {
                  idTipo = bruto;
               } else if (bruto && typeof bruto === 'object' && 'id' in bruto) {
                  idTipo = Number((bruto as { id: number }).id);
               }
            }
            return idTipo;
         });

         const nomeTipoSelecionado = computed(() => {
            const tipo = tipos.value.find((t) => t.id === idTipoInvestimento.value);
            return tipo ? tipo.nome : "Selecione um papel";
         });

         const fechar = (): void => {
            emit("fechar");
         };

         const salvar = (): void => {
            if (!form.idCorretora || !form.idPapel || !form.idMoeda || !idTipoInvestimento.value) {
               mensagem("Atenção", "Campos obrigatórios", "Selecione corretora, papel e moeda.");
            } else {
               const duplicado = investimentos.value.find(
                  (item) =>
                  item.idCorretora === form.idCorretora &&
                  item.idPapel === form.idPapel &&
                  item.id !== (props.registroEdicao?.id || 0)
               );
               
               if (duplicado) {
                  mensagem("Falha", "Investimento existente", "Este papel já está cadastrado nesta corretora.");
               } else {
                  const usuario = store.state.login.usuario;
                  const moedaObj = moedas.value.find((m) => m.id === form.idMoeda);
                  const taxaPadrao = moedaObj && ehMoedaReal(moedaObj.nome) ? 1 : 0;

                  const base: IInvestimento = props.registroEdicao
                     ? {
                          ...props.registroEdicao,
                          idCorretora: form.idCorretora,
                          idPapel: form.idPapel,
                          idTipoInvestimento: idTipoInvestimento.value,
                          idMoeda: form.idMoeda,
                          idUsuario: usuario?.id ?? 0,
                          taxa: props.registroEdicao.taxa > 0 ? props.registroEdicao.taxa : taxaPadrao
                       }
                     : {
                          id: 0,
                          idCorretora: form.idCorretora,
                          idPapel: form.idPapel,
                          idTipoInvestimento: idTipoInvestimento.value,
                          idMoeda: form.idMoeda,
                          idUsuario: usuario?.id ?? 0,
                          quantidade: 0,
                          custoMedio: 0,
                          valorInvestido: 0,
                          valorUnitarioLocal: 0,
                          valorLocal: 0,
                          taxa: taxaPadrao,
                          valorReal: 0
                       };

                  base.valorReal = Number((base.valorLocal * (base.taxa || 1)).toFixed(2));
                  emit("salvar", base);
               }
            }
         };

         return {
            corretoras,
            papeis,
            moedas,
            form,
            nomeTipoSelecionado,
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
      max-width: 480px;
   }

   .modal-cabecalho {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      border-bottom: 1px solid #555;
      padding-bottom: 8px;
   }

   .modal-cabecalho h3 {
      margin: 0;
      font-size: 1.25rem;
   }

   .modal-rodape {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 16px;
   }
</style>
