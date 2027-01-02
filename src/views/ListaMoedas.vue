<template>
   <ListagemGenerica 
      :lista="lista" 
      v-if="lista"
      nomeLista="Moedas" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoMoeda } from "../store/actions.ts";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import ListagemGenerica from "../components/Listas/ListagemGenerica.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from '../services/funcoes.ts';

   export default defineComponent({
      name: "ListaMoedas",
      components: {
         ListagemGenerica
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.moeda.moedas);

         const loadMoedas = async () => {
            try {
               await store.dispatch(acaoMoeda.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as moedas:", error);
               mensagem('Falha', 'Erro ao carregar moedas', 'Ocorreu um erro ao tentar carregar as moedas.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadMoedas();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoMoeda.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoMoeda.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'moeda', 'a');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoMoeda.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'moeda', 'a');
            }
         };

         return({
            lista,
            salvarRegistro,
            removeRegistro,
         });
      }
   });
</script>

<style scoped>
</style>
