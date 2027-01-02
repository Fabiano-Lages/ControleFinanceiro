<template>
   <div class="formulario">
      <form @submit.prevent="salvarRegistro">
         <input type="hidden" id="id" v-model="regTrab.id" />
         <div>
            <label for="nome">Nome:</label>
            <input ref="nomeInput" type="text" id="nome" class="form-control" v-model="regTrab.nome" required />
         </div>
         <div>
            <label for="bandeira">Bandeira:</label>
            <select id="bandeira" class="form-control" v-model="regTrab.idBandeira" required>
               <option value="">Selecione uma bandeira</option>
               <option v-for="bandeira in listaBandeira" :key="bandeira.id" :value="bandeira.id">
                  {{ bandeira.nome }}
               </option>
            </select>
         </div>
         <div class="linha-dias">
            <div>
               <label for="diaVencimento">Dia de vencimento:</label>
               <input
                  type="number"
                  id="diaVencimento"
                  class="form-control"
                  v-model.number="regTrab.diaVencimento"
                  min="1"
                  max="31"
                  required
               />
            </div>
            <div>
               <label for="melhorDia">Melhor dia de compra:</label>
               <input
                  type="number"
                  id="melhorDia"
                  class="form-control"
                  v-model.number="regTrab.melhorDia"
                  min="1"
                  max="31"
                  required
               />
            </div>
         </div>
         <div class="form-check form-switch mt-2">
            <input
               type="checkbox"
               id="ativo"
               class="form-check-input"
               v-model="regTrab.ativo"
            />
            <label for="ativo" class="form-check-label">Ativo</label>
         </div>
         <p>
            <button class="btn btn-primary" type="submit">Salvar</button>
            <button class="btn btn-secondary" type="button" @click="fechaFormulario">Cancelar</button>
         </p>
      </form>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, ref, onMounted, onBeforeUnmount, nextTick } from "vue";
   import { ICartao } from "../../interfaces/ICartao.ts";
   import { IGenerico } from "../../interfaces/IGenerico.ts";
   import { mensagem } from "../../services/funcoes.ts";

   export default defineComponent({
      name: "FormularioCartao",
      props: {
         registro: {
            type: Object as PropType<ICartao>,
            required: true
         },
         listaBandeira: {
            type: Array as PropType<IGenerico[]>,
            required: true
         }
      },
      emits: ['salvarRegistro', 'fechaFormulario'],
      setup(props, { emit }) {
         const regTrab = ref({} as ICartao);
         const nomeInput = ref<HTMLInputElement | null>(null);

         Object.assign(regTrab.value, props.registro);

         // Ao criar um novo cartão, já inicia como ativo
         if (!regTrab.value.id && regTrab.value.ativo === undefined) {
            regTrab.value.ativo = true;
         }

         onMounted(async () => {
            await nextTick();
            nomeInput.value?.focus();
         });

         const diaValido = (dia: number) => {
            return Number.isInteger(dia) && dia >= 1 && dia <= 31;
         };

         const salvarRegistro = () => {
            if (
               regTrab.value.nome &&
               regTrab.value.nome.trim() !== "" &&
               regTrab.value.idBandeira &&
               diaValido(regTrab.value.diaVencimento) &&
               diaValido(regTrab.value.melhorDia)
            ) {
               emit('salvarRegistro', regTrab.value);
            } else {
               mensagem('Atenção', 'Campos obrigatórios', 'Preencha todos os campos corretamente (dias entre 1 e 31).');
            }
         };

         const fechaFormulario = () => {
            emit('fechaFormulario');
         };

         const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
               event.preventDefault();
               salvarRegistro();
            } else if (event.key === "Escape") {
               event.preventDefault();
               fechaFormulario();
            }
         };

         onMounted(() => {
            window.addEventListener("keydown", onKeyDown);
         });

         onBeforeUnmount(() => {
            window.removeEventListener("keydown", onKeyDown);
         });

         return {
            regTrab,
            salvarRegistro,
            fechaFormulario,
            nomeInput
         };
      }
   });
</script>

<style scoped>
   .formulario {
      width: 40%;
      background: #444;
      padding: 10px 20px;
      min-width: 300px;
      border-radius: 5px;
   }

   .formulario p {
      text-align: end;
      margin-bottom: 0;
   }

   .formulario label {
      font-weight: bold;
      font-size: 14px;
   }

   .formulario button {
      margin-top: 10px;
      margin-right: 10px;
   }

   .linha-dias {
      display: flex;
      gap: 12px;
      margin-top: 6px;
   }

   .linha-dias > div {
      flex: 1;
   }
</style>