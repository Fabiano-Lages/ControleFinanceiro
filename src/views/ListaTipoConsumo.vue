<template>
   <ListagemTipoConsumo 
      :lista="lista" 
      v-if="lista"
      nomeLista="Tipo de consumo" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoTipoConsumo } from "../store/actions.ts";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import ListagemTipoConsumo from "../components/Listas/ListagemTipoConsumo.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from "../services/funcoes.ts";

   export default defineComponent({
      name: "ListaTipoConsumo",
      components: {
         ListagemTipoConsumo
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.tipoConsumo.tipoConsumo);

         const loadTipoConsumo = async () => {
            try {
               await store.dispatch(acaoTipoConsumo.LISTA);
            } catch (error) {
               console.error("Erro ao carregar os tipos de consumo:", error);
               mensagem('Falha', 'Erro ao carregar tipos de consumo', 'Ocorreu um erro ao tentar carregar os tipos de consumo.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadTipoConsumo();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoTipoConsumo.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoTipoConsumo.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'tipo de consumo', 'o');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoTipoConsumo.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'tipo de consumo', 'o');
            }
         };

         return({
            lista,
            salvarRegistro,
            removeRegistro
         });
      }
   });
</script>

<style scoped>
</style>
