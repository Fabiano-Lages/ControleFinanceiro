<template>
   <div class="principal">
      <header>
         <TituloListas valor="Cartões" />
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
         <FormularioCartao
            v-if="edita || novo"
            :registro="registro"
            :listaBandeira="listaBandeira"
            @salvarRegistro="salvarRegistro"
            @fechaFormulario="fechaFormulario"
         />
      </div>
   </div>
</template>

<script lang="ts">
   import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from "vue";
   import { useStore } from "../store/index.ts";
   import { ICartao } from "../interfaces/ICartao.ts";
   import RegistroGenerico from "../components/RegistroGenerico.vue";
   import ControlesEdicao from "../components/ControlesEdicao.vue";
   import FormularioCartao from "../components/FormularioCartao.vue";
   import TituloListas from "../components/TituloListas.vue";
   import { mensagem } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ListagemCartoes",
      components: {
         RegistroGenerico,
         ControlesEdicao,
         FormularioCartao,
         TituloListas
      },
      props: {
         lista: {
            type: Array as () => ICartao[],
            required: true
         }
      },
      emits: ["removeRegistro", "salvarRegistro"],
      setup(props, { emit }) {
         const store = useStore();
         const listaBandeira = computed(() => store.state.bandeira.bandeiras);

         const registro = ref({} as ICartao);
         const novo = ref(false);
         const edita = ref(false);

         const limpaSelecao = () => {
            registro.value = {} as ICartao;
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
            if (registro.value.id) {
               edita.value = true;
            }
         };

         const removeRegistro = () => {
            if (registro.value.id) {
               emit('removeRegistro', registro.value);
               limpaSelecao();
            }
         };

         const selecionaRegistro = (item: ICartao) => {
            limpaSelecao();
            if (item) {
               Object.assign(registro.value, item);
            }
         };

         const salvarRegistro = (regTrab: ICartao) => {
            const exst = props.lista.find(
               item =>
                  item.nome.toLowerCase() === regTrab.nome.toLowerCase() &&
                  item.idBandeira === regTrab.idBandeira &&
                  item.id !== regTrab.id
            );

            if (!exst) {
               emit('salvarRegistro', regTrab);
               fechaFormulario();
            } else {
               mensagem('Falha', 'Cartão existente', 'Já existe um cartão com o mesmo nome para esta bandeira.');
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
               } else if (event.key == "ArrowUp") {
                  event.preventDefault();
                  const index = props.lista.findIndex(item => item.id === registro.value.id);
                  if (index > 0) {
                     selecionaRegistro(props.lista[index - 1]);
                  }
               } else if (event.key == "ArrowDown") {
                  event.preventDefault();
                  const index = props.lista.findIndex(item => item.id === registro.value.id);
                  if (index < props.lista.length - 1) {
                     selecionaRegistro(props.lista[index + 1]);
                  }
               }
            }
         };

         onMounted(() => {
            window.addEventListener("keydown", onKeyDown);
            if (props.lista && props.lista.length > 0) {
               selecionaRegistro(props.lista[0]);
            }
         });

         onBeforeUnmount(() => {
            window.removeEventListener("keydown", onKeyDown);
         });

         return {
            criarItem,
            editarItem,
            removeRegistro,
            selecionaRegistro,
            limpaSelecao,
            fechaFormulario,
            salvarRegistro,
            listaBandeira,
            registro,
            novo,
            edita
         };
      }
   });
</script>

<style scoped>
</style>