<template>
   <div class="principal">
      <header>
         <TituloListas :valor="'Concessionárias'" />
         <ControlesEdicao
            :registro="registro"
            @criarItem="criarItem"
            @editarItem="editarItem"
            @removeRegistro="removeRegistro"
         />
      </header>
      <div class="trabalho">
         <RegistroGenerico
            v-if="lista"
            :lista="lista"
            :registroSelecionado="registro"
            @editarItem="editarItem"
            @criarItem="criarItem"
            @selecionado="selecionaRegistro"
         />
         <FormularioConcessionaria
            v-if="edita || novo"
            :registro="registro"
            @salvarRegistro="salvarRegistro"
            @fechaFormulario="fechaFormulario"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, ref, onMounted, onBeforeUnmount } from "vue";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import { IConcessionaria } from "../interfaces/IConcessionaria.ts";
   import RegistroGenerico from "../components/RegistroGenerico.vue";
   import ControlesEdicao from "../components/ControlesEdicao.vue";
   import FormularioConcessionaria from "../components/FormularioConcessionaria.vue";
   import TituloListas from "../components/TituloListas.vue";
   import { mensagem } from '../services/funcoes.ts';

   export default defineComponent({
      name: "ListagemConcessionaria",
      components: {
         RegistroGenerico,
         ControlesEdicao,
         FormularioConcessionaria,
         TituloListas
      },
      props: {
         lista: {
            type: Array as () => IGenerico[],
            required: true
         }
      },
      setup(props,{emit}) {
         const registro = ref({} as IConcessionaria);
         const novo = ref(false);
         const edita = ref(false);

         const limpaSelecao = () => {
            registro.value = {} as IConcessionaria;
         };

         const fechaFormulario = () => {
            novo.value = false;
            edita.value = false;
         };

         const criarItem = () => {
            limpaSelecao();
            novo.value = true;
         };

         const editarItem = () => {
            if(registro.value.id) {
               edita.value = true;
            }
         };

         const removeRegistro = () => {
            if (registro.value.id) {
               emit('removeRegistro', registro.value);
               limpaSelecao();
            }
         };

         const selecionaRegistro = (item: IGenerico) => {
            limpaSelecao();
            if(item) {
               Object.assign(registro.value, item);
            }
         };

         const salvarRegistro = (regTrab: IGenerico) => {
            const exst = props.lista.find(item => item.nome.toLowerCase() === regTrab.nome.toLowerCase() && item.id !== regTrab.id);
            if(!exst) {
               emit('salvarRegistro', regTrab);
               fechaFormulario();
            } else {
               mensagem('Falha', `Concessioária existente`, `Já existe um(a) concessionária com o mesmo nome.`);
            }
         };

         const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Insert") {
               event.preventDefault();
               criarItem();
            } else if (event.key === "Enter") {
               event.preventDefault();
               editarItem();
            } else if (event.key === "Delete") {
               event.preventDefault();
               removeRegistro();
            } else if(event.key == "ArrowUp") {
               event.preventDefault();
               const index = props.lista.findIndex(item => item.id === registro.value.id);
               if(index > 0) {
                  selecionaRegistro(props.lista[index - 1]);
               }
            } else if(event.key == "ArrowDown") {
               event.preventDefault();
               const index = props.lista.findIndex(item => item.id === registro.value.id);
               if(index < props.lista.length - 1) {
                  selecionaRegistro(props.lista[index + 1]);
               }
            }
         };

         onMounted(() => {
            window.addEventListener("keydown", onKeyDown);
            if(props.lista && props.lista.length > 0) {
               selecionaRegistro(props.lista[0]);
            }
         });

         onBeforeUnmount(() => {
            window.removeEventListener("keydown", onKeyDown);
         });

         return({
            criarItem,
            editarItem,
            removeRegistro,
            selecionaRegistro,
            limpaSelecao,
            fechaFormulario,
            salvarRegistro,
            registro,
            novo,
            edita
         });
      }
   });
</script>

<style scoped>

</style>