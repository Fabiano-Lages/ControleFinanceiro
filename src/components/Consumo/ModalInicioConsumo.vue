<template>
   <div class="modal-overlay" @keydown.esc="fechaFormulario">
      <div class="modal-caixa">
         <div class="modal-cabecalho">
            <h3>Início do controle de {{concessionaria.nome}}</h3>
            <button type="button" class="btn-close btn-close-white" aria-label="Fechar" @click="fechaFormulario"></button>
         </div>
         <form @submit.prevent="salvarRegistro">
            <input type="hidden" id="id" v-model="formConsumo.id" />
            <div class="d-flex justify-content-around">
               <div>
                  <label for="cs-data">Data:</label>
                  <input id="cs-data" type="date" class="form-control" v-model="data" required />
               </div>
               <div>
                  <label for="cs-proxima">Proxima:</label>
                  <input id="cs-proxima" type="date" class="form-control" v-model="proxima" required />
               </div>
               <div>
                  <label for="cs-ultima">Anterior:</label>
                  <input id="cs-ultima" type="date" class="form-control" v-model="anterior" required />
               </div>
            </div>
            <div class="d-flex justify-content-around mt-4">
               <div>
                  <label for="tipo">Tipo de consumo:</label>
                  <select id="tipo" class="form-control" v-model="formConsumo.idTipo" required>
                     <option value="">Selecione um tipo</option>
                     <option v-for="tipo in listaTipo" :key="tipo.id" :value="tipo.id">
                        {{ tipo.nome }}
                     </option>
                  </select>
               </div>
               <div>
                  <label for="cs-ultimaLeitura">Última leitura:</label>
                  <input id="cs-ultimaLeitura" type="number" class="form-control text-end" v-model="formConsumo.inicio" required />
               </div>         
               <div>
                  <label for="cs-minimo">Consumo mínimo:</label>
                  <input id="cs-minimo" type="number" class="form-control text-end" v-model="formConsumo.minimo" required />
               </div>         
            </div>
            <div class="modal-rodape">
               <button class="btn btn-primary" type="submit">Salvar</button>
               <button class="btn btn-secondary" type="button" @click="fechaFormulario">Cancelar</button>
            </div>
         </form>
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, PropType, ref, onMounted, onBeforeUnmount } from "vue";
   import { IConsumo } from "../../interfaces/IConsumo.ts";
   import { IGenerico } from "../../interfaces/IGenerico.ts";
   import { mensagem } from "../../services/funcoes.ts";
   import { IConcessionaria } from "../../interfaces/IConcessionaria.ts";

   export default defineComponent({
      name: "ModalInicioConsumo",
      props: {
         concessionaria: {
            type: Object as PropType<IConcessionaria>,
            required: true
         },
         listaTipo: {
            type: Array as PropType<IGenerico[]>,
            required: true
         },
         registro: {
            type: Object as PropType<IConsumo>,
            default: undefined
         }
      },
      components: {
      },
      emits: ['salvarRegistro', 'fechaFormulario'],
      setup(props, {emit}) {
         const formConsumo = ref({} as IConsumo);
         const data = ref("");
         const proxima = ref("");
         const anterior = ref("");

         if(props.registro) {
            formConsumo.value = {...props.registro};

            data.value = formConsumo.value.data.toISOString().split('T')[0];
            proxima.value = formConsumo.value.proxima.toISOString().split('T')[0];
            anterior.value = formConsumo.value.anterior.toISOString().split('T')[0];
         }

         const salvarRegistro = () => {
            if(formConsumo.value.idTipo && data.value && proxima.value && anterior.value && formConsumo.value.inicio && formConsumo.value.minimo) {
               formConsumo.value.idConcessionaria = props.concessionaria.id;
               formConsumo.value.data = new Date(data.value + "T00:00:00");
               formConsumo.value.proxima = new Date(proxima.value + "T00:00:00");
               formConsumo.value.anterior = new Date(anterior.value + "T00:00:00");

               emit('salvarRegistro', formConsumo.value);
            } else {
               mensagem('Atenção', 'Campos obrigatórios', 'Todos os campos são obrigatórios.');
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
            formConsumo,
            data,
            proxima,
            anterior,
            salvarRegistro,
            fechaFormulario
         };
      }
   });
</script>

<style scoped>
   .modal-caixa {
      max-width: 680px;
   }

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
</style>