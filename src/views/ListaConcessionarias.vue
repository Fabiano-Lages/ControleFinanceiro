<template>
   <ListagemGenerica 
      :lista="lista" 
      v-if="lista"
      nomeLista="Concessionarias" 
      @removeRegistro="removeRegistro"
      @salvarRegistro="salvarRegistro"
   />
</template>

<script lang="ts">
   import { computed, defineComponent, onMounted } from "vue";
   import { useStore } from "../store/index.ts";
   import { acaoCorretora } from "../store/actions.ts";
   import { IGenerico } from "../interfaces/IGenerico.ts";
   import ListagemGenerica from "../components/ListagemGenerica.vue";
   import { mensagem, notificarSalvamento, notificarExclusao, IResultadoExclusao } from '../services/funcoes.ts';

   export default defineComponent({
      name: "ListaConcessionarias",
      components: {
         ListagemGenerica
      },
      setup() {
         const store = useStore();
         const lista = computed(() => store.state.corretora.corretoras);

         const loadCorretoras = async () => {
            try {
               await store.dispatch(acaoCorretora.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as corretoras:", error);
               mensagem('Falha', 'Erro ao carregar corretoras', 'Ocorreu um erro ao tentar carregar as corretoras.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadCorretoras();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoCorretora.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoCorretora.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'corretora', 'a');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoCorretora.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'corretora', 'a');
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
