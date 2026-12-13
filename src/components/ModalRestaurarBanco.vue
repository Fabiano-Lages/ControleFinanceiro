<template>
   <div class="modal-overlay" @click.self="fechar">
      <div class="modal-restaurar-box shadow-lg">
         <div class="modal-cabecalho d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Restaurar Backup (JSON)</h5>
            <button
               type="button"
               class="btn-close btn-close-white"
               aria-label="Fechar"
               :disabled="processando"
               @click="fechar"
            ></button>
         </div>

         <form @submit.prevent="confirmarRestauracao">
            <div class="alert alert-warning py-2 px-3 small mb-3" role="alert">
               <strong>Atenção:</strong> A restauração substituirá os dados atuais das tabelas presentes no arquivo de backup.
            </div>

            <div class="mb-3">
               <label for="arquivo-backup-json" class="form-label">
                  Selecione o arquivo de backup (<code>.json</code>):
               </label>
               <input
                  id="arquivo-backup-json"
                  ref="inputArquivo"
                  type="file"
                  accept=".json,application/json"
                  class="form-control"
                  :disabled="processando"
                  @change="aoSelecionarArquivo"
                  required
               />
            </div>

            <div v-if="resumoArquivo" class="resumo-arquivo p-2 rounded mb-3 small">
               <div class="fw-semibold text-info mb-1">Resumo do arquivo selecionado:</div>
               <div><strong>Arquivo:</strong> {{ resumoArquivo.nome }}</div>
               <div><strong>Tabelas identificadas:</strong> {{ resumoArquivo.tabelas.length }}</div>
               <div><strong>Total de registros:</strong> {{ resumoArquivo.totalRegistros }}</div>
            </div>

            <div class="modal-rodape d-flex justify-content-end gap-2 mt-4">
               <button
                  type="submit"
                  class="btn btn-warning"
                  :disabled="!dadosJson || processando"
               >
                  {{ processando ? "Restaurando..." : "Restaurar Banco" }}
               </button>
               <button
                  type="button"
                  class="btn btn-secondary"
                  :disabled="processando"
                  @click="fechar"
               >
                  Cancelar
               </button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, ref } from "vue";
   import { banco } from "../services/banco.ts";
   import { mensagem } from "../services/funcoes.ts";
   import { IResultado } from "../interfaces/IResultado.ts";

   interface IResumoBackup {
      nome: string;
      tabelas: string[];
      totalRegistros: number;
   }

   export default defineComponent({
      name: "ModalRestaurarBanco",
      emits: ["fechar", "restaurado"],
      setup(_, { emit }) {
         const inputArquivo = ref<HTMLInputElement | null>(null);
         const dadosJson = ref<Record<string, object[]> | null>(null);
         const resumoArquivo = ref<IResumoBackup | null>(null);
         const processando = ref(false);

         const limparSelecao = (): void => {
            dadosJson.value = null;
            resumoArquivo.value = null;
            if (inputArquivo.value) {
               inputArquivo.value.value = "";
            }
         };

         const fechar = (): void => {
            if (processando.value) return;
            limparSelecao();
            emit("fechar");
         };

         const aoSelecionarArquivo = async (event: Event): Promise<void> => {
            const input = event.target as HTMLInputElement;
            const arquivo = input.files?.[0];

            dadosJson.value = null;
            resumoArquivo.value = null;

            if (!arquivo) return;

            try {
               const texto = await arquivo.text();
               const json = JSON.parse(texto) as Record<string, object[]>;

               if (!json || typeof json !== "object" || Array.isArray(json)) {
                  mensagem("Falha", "Erro", "Estrutura de arquivo JSON inválida.");
                  limparSelecao();
                  return;
               }

               const tabelas = Object.keys(json).filter((chave) => Array.isArray(json[chave]));
               if (tabelas.length === 0) {
                  mensagem("Falha", "Erro", "Nenhuma tabela de dados encontrada no JSON.");
                  limparSelecao();
                  return;
               }

               const totalRegistros = tabelas.reduce((acc, nome) => acc + json[nome].length, 0);

               dadosJson.value = json;
               resumoArquivo.value = {
                  nome: arquivo.name,
                  tabelas,
                  totalRegistros
               };
            } catch {
               mensagem("Falha", "Erro", "Não foi possível ler o arquivo JSON.");
               limparSelecao();
            }
         };

         const confirmarRestauracao = async (): Promise<void> => {
            if (!dadosJson.value || processando.value) return;

            processando.value = true;
            try {
               const resultado = await banco.importDatabase(dadosJson.value);

               if (resultado.sucesso) {
                  mensagem("Sucesso", "Sucesso", resultado.mensagem);
                  emit("restaurado");
                  limparSelecao();
                  emit("fechar");
               } else {
                  mensagem("Falha", "Erro", resultado.mensagem);
               }
            } catch (erro) {
               const resErro = erro as IResultado;
               mensagem("Falha", "Erro", resErro?.mensagem || "Erro ao restaurar o banco de dados.");
            } finally {
               processando.value = false;
            }
         };

         return {
            inputArquivo,
            dadosJson,
            resumoArquivo,
            processando,
            fechar,
            aoSelecionarArquivo,
            confirmarRestauracao
         };
      }
   });
</script>

<style scoped>
   .modal-overlay {
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1060;
   }

   .modal-restaurar-box {
      background-color: #2f2f2f;
      color: whitesmoke;
      border: 1px solid #494949;
      border-radius: 8px;
      width: 100%;
      max-width: 480px;
      padding: 1.5rem;
   }

   .modal-cabecalho {
      border-bottom: 1px solid #494949;
      padding-bottom: 0.75rem;
      margin-bottom: 1rem;
   }

   .resumo-arquivo {
      background-color: #242424;
      border: 1px solid #444;
   }
</style>