<template>
   <div class="modal-overlay" @keydown.esc="fechar">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Chaves de Serviços</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechar"></button>
         </div>

         <div class="modal-corpo">
            <div class="row">
               <div class="col-12 d-flex flex-row gap-1 mb-2">
                  <button type="button" class="btn btn-primary" @click="novaChave = true">Nova Chave</button>
                  <button type="button" class="btn btn-danger" @click="excluirChave" :disabled="!chaveSelecionada">Excluir Chave</button>
               </div>
               <div class="col-6">
                  <select name="lstChaves" id="lstChaves" class="form-control form-select" v-model="chaveSelecionada" size="5">
                     <option value="">Selecione uma chave</option>
                     <option v-for="chave in lista" :key="chave.id" :value="chave.id">
                        {{ chave.nome }}
                     </option>
                  </select>
               </div>
               <div v-if="chaveSelecionada || novaChave" class="col-6 d-flex flex-column gap-2">
                  <div>
                     <label for="txtChave">Chave:</label>
                     <input type="text" id="txtChave" class="form-control" v-model="chave">
                  </div>
                  <div>
                     <label for="txtValor">Valor:</label>
                     <input type="text" id="txtValor" class="form-control" v-model="valor">
                  </div>
                  <div class="d-flex justify-content-end gap-2">
                     <button type="button" class="btn btn-success" @click="salvarChave">Salvar</button>
                     <button type="button" class="btn btn-secondary" @click="cancelaChave">cancelar</button>
                  </div>
               </div>
            </div>
         </div>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, computed, ref, onMounted, watch } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoChave } from "../store/actions.ts";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ModalChave",
      props: {
      },
      emits: ["fechar"],
      setup(_, {emit}) {
         const store = useStore();

         const lista = computed(() => store.state.chave.chaves);
         const chaveSelecionada = ref<number | null>(null);
         const novaChave = ref<boolean>(false);
         const chave = ref<string>('');
         const valor = ref<string>('');

         const loadConfiguracao = async () => {
            try {
               await store.dispatch(acaoChave.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as chaves:", error);
               mensagem('Falha', 'Erro ao carregar chaves', 'Ocorreu um erro ao tentar carregar as chaves.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadConfiguracao();
            }
         });

         const excluirChave = async () => {
            if (chaveSelecionada.value !== null) {
               const resultado = await store.dispatch(acaoChave.EXCLUI, chaveSelecionada.value);
               if (resultado) {
                  chaveSelecionada.value = null;
                  chave.value = '';
                  valor.value = '';
               } else {
                  mensagem("Falha", "Erro ao excluir", "Erro ao excluir a chave");
               }
            }
         };

         const salvarChave = async () => {
            let resultado = false;
            if (novaChave.value) {
               resultado = await store.dispatch(acaoChave.ADICIONA, { 
                  nome: chave.value, 
                  valor: valor.value 
               });
            } else if (chaveSelecionada.value !== null) {
               resultado = await store.dispatch(acaoChave.ALTERA, { 
                  id: chaveSelecionada.value, 
                  nome: chave.value, 
                  valor: valor.value 
               });
            }

            if (resultado) {
               novaChave.value = false;
               chaveSelecionada.value = null;
               chave.value = '';
               valor.value = '';
            } else {
               if (chaveSelecionada.value !== null) {
                  mensagem("Falha", "Erro ao atualizar", "Erro ao atualizar a chave");
               } else {
                  mensagem("Falha", "Erro ao adicionar", "Erro ao adicionar a chave");
               }
            }
         };

         const cancelaChave = () => {
            novaChave.value = false;
            chaveSelecionada.value = null;
            chave.value = '';
            valor.value = '';
         };

         const fechar = () => {
            emit("fechar");
         };

         watch(chaveSelecionada, (novoValor) => {
            if (novoValor !== null) {
               const chaveSelecionadaObj = lista.value.find(chave => chave.id === novoValor);
               if (chaveSelecionadaObj) {
                  chave.value = chaveSelecionadaObj.nome;
                  valor.value = chaveSelecionadaObj.valor;
               }
            } else {
               chave.value = '';
               valor.value = '';
            }
         });

         return({
            lista,
            chaveSelecionada,
            novaChave,
            chave,
            valor,
            excluirChave,
            salvarChave,
            cancelaChave,
            fechar
         });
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
      font-size: 1.25rem;
   }

   select {
      height: 175px;
   }
</style>