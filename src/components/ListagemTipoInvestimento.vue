<template>
   <div class="principal">
      <header>
         <TituloListas valor="Tipo de Investimento" />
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
         <FormularioTipoInvestimento
            v-if="edita || novo"
            :registro="registro"
            :listaTipo="listaTipo"
            @salvarRegistro="salvarRegistro"
            @fechaFormulario="fechaFormulario"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from "vue";
   import { useStore } from "../store/index.ts";
   import { ITipoInvestimento } from "../interfaces/ITipoInvestimento.ts";
   import RegistroGenerico from "../components/RegistroGenerico.vue";
   import ControlesEdicao from "../components/ControlesEdicao.vue";
   import FormularioTipoInvestimento from "../components/FormularioTipoInvestimento.vue";
   import TituloListas from "../components/TituloListas.vue";
   import { mensagem } from '../services/funcoes.ts';

   export default defineComponent({
      name: "ListagemTipoInvestimento",
      components: {
         RegistroGenerico,
         ControlesEdicao,
         FormularioTipoInvestimento,
         TituloListas
      },
      props: {
         lista: {
            type: Array as () => ITipoInvestimento[],
            required: true
         }
      },
      emits: ["removeRegistro", "salvarRegistro"],
      setup(props,{emit}) {
         const store = useStore();
         const listaTipo = computed(() => store.state.tipoInvestimento.tipoInvestimentos);

         const registro = ref({} as ITipoInvestimento);
         const novo = ref(false);
         const edita = ref(false);

         const limpaSelecao = () => {
            registro.value = {} as ITipoInvestimento;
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

         const selecionaRegistro = (item: ITipoInvestimento) => {
            limpaSelecao();
            if(item) {
               Object.assign(registro.value, item);
            }
         };

         const salvarRegistro = (regTrab: ITipoInvestimento) => {
            const exst = props.lista.find(
               item => 
                  item.nome.toLowerCase() === regTrab.nome.toLowerCase() && 
                  item.id !== regTrab.id
            );
            if(!exst) {
               emit('salvarRegistro', regTrab);
               fechaFormulario();
            } else {
               mensagem('Falha', `Papel existente`, `Já existe um papel com o mesmo nome para este tipo de investimento.`);
            }
         };

         const onKeyDown = (event: KeyboardEvent) => {
            if (!edita.value && !novo.value) {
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
            listaTipo,
            registro,
            novo,
            edita
         });
      }
   });
</script>

<style scoped>
</style>