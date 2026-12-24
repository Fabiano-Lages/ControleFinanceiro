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
   import { acaoConcessionaria } from "../store/actions.ts";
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
         const lista = computed(() => store.state.concessionaria.concessionarias);

         const loadConcessionarias = async () => {
            try {
               await store.dispatch(acaoConcessionaria.LISTA);
            } catch (error) {
               console.error("Erro ao carregar as corretoras:", error);
               mensagem('Falha', 'Erro ao carregar corretoras', 'Ocorreu um erro ao tentar carregar as corretoras.');
            }
         };

         onMounted(() => {
            if(!lista.value || lista.value.length === 0) {
               loadConcessionarias();
            }
         });

         const salvarRegistro = async (regTrab: IGenerico) => {
            let resultado = false;
            if (regTrab.id) {
               resultado = await store.dispatch(acaoConcessionaria.ALTERA, regTrab);
            } else {
               resultado = await store.dispatch(acaoConcessionaria.ADICIONA, regTrab);
            }

            notificarSalvamento(resultado, 'concessionaria', 'a');
         };

         const removeRegistro = async (regTrab: IGenerico) => {
            if (!regTrab.id) {
               return;
            }
            if(window.confirm("Deseja realmente excluir?")) {
               const resultado: IResultadoExclusao = await store.dispatch(acaoConcessionaria.EXCLUI, regTrab.id);
               notificarExclusao(resultado, 'concessionaria', 'a');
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
