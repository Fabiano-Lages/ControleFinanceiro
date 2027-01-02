<template>
   <ListagemGenerica 
      :lista="lista" 
      v-if="lista"
      nomeLista="Fornecedores" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoFornecedor } from "../store/actions.ts";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import ListagemGenerica from "../components/Listas/ListagemGenerica.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from '../services/funcoes.ts';

    export default defineComponent({
        name: 'ListaFornecedor',
        components: {
         ListagemGenerica
        },
        setup() {
            const store = useStore();
         const lista = computed(() => store.state.fornecedor.fornecedores);

         const loadFornecedores = async () => {
            try {
               await store.dispatch(acaoFornecedor.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as fornecedores:", error);
               mensagem('Falha', 'Erro ao carregar fornecedores', 'Ocorreu um erro ao tentar carregar as fornecedores.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadFornecedores();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoFornecedor.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoFornecedor.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'bandeira', 'a');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoFornecedor.EXCLUI, regTrab.id);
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