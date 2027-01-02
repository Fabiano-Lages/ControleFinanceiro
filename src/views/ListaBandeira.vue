<template>
   <ListagemGenerica 
      :lista="lista" 
      v-if="lista"
      nomeLista="Bandeiras" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoBandeira } from "../store/actions.ts";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import ListagemGenerica from "../components/Listas/ListagemGenerica.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from '../services/funcoes.ts';

    export default defineComponent({
        name: 'ListaBandeira',    
        components: {
         ListagemGenerica
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.bandeira.bandeiras);

         const loadBandeiras = async () => {
            try {
               await store.dispatch(acaoBandeira.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as bandeiras:", error);
               mensagem('Falha', 'Erro ao carregar bandeiras', 'Ocorreu um erro ao tentar carregar as bandeiras.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadBandeiras();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoBandeira.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoBandeira.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'bandeira', 'a');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoBandeira.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'bandeira', 'a');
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