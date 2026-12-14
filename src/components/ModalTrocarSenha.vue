<template>
   <div class="modal-overlay" @click.self="fechar">
      <div class="modal-senha-box shadow-lg">
         <div class="modal-cabecalho d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Alterar Senha</h5>
            <button
               type="button"
               class="btn-close btn-close-white"
               aria-label="Fechar"
               :disabled="processando"
               @click="fechar"
            ></button>
         </div>

         <form @submit.prevent="salvarNovaSenha">
            <div class="mb-3">
               <label for="senha-atual" class="form-label">Senha Atual:</label>
               <input
                  id="senha-atual"
                  type="password"
                  class="form-control"
                  v-model="form.senhaAtual"
                  placeholder="Digite sua senha atual"
                  required
                  autofocus
               />
            </div>

            <div class="mb-3">
               <label for="senha-nova" class="form-label">Nova Senha:</label>
               <input
                  id="senha-nova"
                  type="password"
                  class="form-control"
                  v-model="form.novaSenha"
                  placeholder="Digite a nova senha"
                  required
               />
            </div>

            <div class="mb-3">
               <label for="senha-confirma" class="form-label">Confirmar Nova Senha:</label>
               <input
                  id="senha-confirma"
                  type="password"
                  class="form-control"
                  v-model="form.confirmarSenha"
                  placeholder="Repita a nova senha"
                  required
               />
            </div>

            <div class="modal-rodape d-flex justify-content-end gap-2 mt-4">
               <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="processando"
               >
                  {{ processando ? "Salvando..." : "Alterar Senha" }}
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
   import { defineComponent, PropType, reactive, ref } from "vue";
   import { IUsuario } from "../interfaces/IUsuario.ts";
   import { banco } from "../services/banco.ts";
   import { gerarHashSenha, verificarSenha } from "../services/criptografia.ts";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ModalTrocarSenha",
      props: {
         usuario: {
            type: Object as PropType<IUsuario>,
            required: true
         }
      },
      emits: ["fechar"],
      setup(props, { emit }) {
         const processando = ref(false);

         const form = reactive({
            senhaAtual: "",
            novaSenha: "",
            confirmarSenha: ""
         });

         const fechar = (): void => {
            if (processando.value) return;
            emit("fechar");
         };

         const salvarNovaSenha = async (): Promise<void> => {
            if (processando.value) return;

            if (form.novaSenha !== form.confirmarSenha) {
               mensagem("Falha", "Erro", "A nova senha e a confirmação não conferem.");
               return;
            }

            if (form.senhaAtual === form.novaSenha) {
               mensagem("Falha", "Erro", "A nova senha deve ser diferente da senha atual.");
               return;
            }

            processando.value = true;
            try {
               // Busca o registro completo no IndexedDB (já que state.usuario tem senha: undefined)
               const usuarios = (await banco.listaRegistros("usuario")) as IUsuario[];
               const registroBanco = usuarios.find((u) => u.id === props.usuario.id);

               if (!registroBanco || !registroBanco.senha) {
                  mensagem("Falha", "Erro", "Usuário não encontrado no banco de dados.");
                  return;
               }

               const senhaAtualConfere = await verificarSenha(form.senhaAtual, registroBanco.senha);
               if (!senhaAtualConfere) {
                  mensagem("Falha", "Erro", "Senha atual incorreta.");
                  return;
               }

               const novoHash = await gerarHashSenha(form.novaSenha);
               await banco.updateData("usuario", registroBanco.id, {
                  ...registroBanco,
                  senha: novoHash
               });

               mensagem("Sucesso", "Sucesso", "Senha alterada com sucesso!");
               emit("fechar");
            } catch (erro) {
               console.error("Erro ao alterar senha:", erro);
               mensagem("Falha", "Erro", "Não foi possível alterar a senha.");
            } finally {
               processando.value = false;
            }
         };

         return {
            form,
            processando,
            fechar,
            salvarNovaSenha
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

   .modal-senha-box {
      background-color: #2f2f2f;
      color: whitesmoke;
      border: 1px solid #494949;
      border-radius: 8px;
      width: 100%;
      max-width: 420px;
      padding: 1.5rem;
   }

   .modal-cabecalho {
      border-bottom: 1px solid #494949;
      padding-bottom: 0.75rem;
      margin-bottom: 1.25rem;
   }
</style>